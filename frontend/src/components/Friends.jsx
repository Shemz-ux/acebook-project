import { useState, useEffect } from "react";
import { Link } from "react-router-dom"

export default function Friends({loggedInUserId}) {
    const userId = String(loggedInUserId);
    const [friends, setFriends] = useState([]);

    const getFriends = async () => {
        try {
            const res = await fetch(`http://localhost:3000/users/${userId}/friends`, {
                headers: {
                    Authorization: "Bearer " + localStorage.getItem("token")
                }
            });
            const data = await res.json();
            // console.log("Friends data:", data); // Debug log

            // Handle if API returns an empty array of friends
            const friendsList = Array.isArray(data) ? data : (data.friends || []);
            setFriends(friendsList);
            return friendsList;
        } catch (err) {
            console.error(err);
            setFriends([]);
            return [];
        }
    }

    const removeFriend = async (friendId) => {
        // Immediately remove from UI (optimistic update)
        setFriends(prevFriends => 
            prevFriends.filter(friend => String(friend._id) !== String(friendId))
        );
        
        try {
            const res = await fetch(`http://localhost:3000/users/${userId}/friends/remove/${friendId}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: "Bearer " + localStorage.getItem("token")
                }
            });
            const data = await res.json();
            console.log("Remove friend response:", data); // Debug log
            
            if (!res.ok) {
                // If request failed, refresh to get accurate state
                getFriends();
            }
        } catch (err) {
            console.error(err);
            // On error, refresh to get accurate state
            getFriends();
        }
    }

    useEffect(() => {
        getFriends();
    }, [userId]); // Only re-fetch when userId changes

    return (
        <div className="space-y-4 ">
            {friends.length === 0 ? (
                <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="text-gray-400 mb-3">
                        <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 text-lg font-medium">No friends yet</p>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Start connecting with people!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {friends.map((friend) => (
                        <div
                            key={friend._id}
                            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5 hover:shadow-md transition-shadow"
                        >
                            <Link
                              to={`/profile/${friend.username}`}
                              className="flex items-center gap-4 mb-4 hover:opacity-90"
                            >
                                <img
                                    src={friend.profile_picture || 'https://st3.depositphotos.com/6672868/13701/v/450/depositphotos_137014128-stock-illustration-user-profile-icon.jpg'}
                                    alt={friend.username}
                                    className="w-16 h-16 rounded-full object-cover border-2 border-purple-100"
                                />
                                <div className="flex-1 min-w-0">
                                    <p className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                                        {friend.username}
                                    </p>
                                    <p className="text-sm text-gray-500 dark:text-gray-300">Friend</p>
                                </div>
                            </Link>
                            <button
                                onClick={() => removeFriend(friend._id)}
                                className="w-full py-2.5 px-4 bg-red-50 text-red-600 rounded-lg font-medium hover:bg-red-100 transition-colors border border-red-200
                                dark:bg-red-900/20 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-900/40"
                            >
                                Remove Friend
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

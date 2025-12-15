import { useEffect } from "react";
import { useState } from "react";
import { Link } from "react-router-dom";

export default function FriendRequests({loggedInUserId}) {
    const userId = String(loggedInUserId);
    const [friendRequests, setFriendRequests] = useState([]);
    const [isProcessing, setIsProcessing] = useState(false);
    
    const getFriendRequests = async (force = false) => {
        // Don't fetch if currently processing a request (unless forced)
        if (isProcessing && !force) return;
        
        try {
            const res = await fetch(`http://localhost:3000/users/${userId}/friend-requests/received`, {
                headers: {
                    Authorization: "Bearer " + localStorage.getItem("token")
                }
            });
            const data = await res.json();
            console.log("Friend requests data:", data); // Debug log
            // Handle if API returns an empty array of friend requests
            const friendRequestsList = Array.isArray(data) ? data : (data.friendRequests || []);
            setFriendRequests(friendRequestsList);
            return friendRequestsList;
        } catch (err) {
            console.error(err);
            setFriendRequests([]);
            return [];
        }
    }

    const acceptFriendRequest = async (friendRequestId) => {
        // Immediately remove from UI (optimistic update)
        setFriendRequests(prevRequests => 
            prevRequests.filter(request => 
                String(request.senderId._id || request.senderId) !== String(friendRequestId)
            )
        );
        
        setIsProcessing(true);
        try {
            const res = await fetch(`http://localhost:3000/users/${userId}/friend-requests/${friendRequestId}/accept`, {
                method: "PATCH",
                headers: {
                    Authorization: "Bearer " + localStorage.getItem("token")
                }
            });
            const data = await res.json();
            console.log("Accept friend request response:", data); // Debug log
            
            if (!res.ok) {
                // If request failed, refresh to get accurate state
                await getFriendRequests(true);
            }
        } catch (err) {
            console.error(err);
            // On error, refresh to get accurate state
            await getFriendRequests(true);
        } finally {
            setTimeout(() => setIsProcessing(false), 1000); // Keep processing flag for 1 second
        }
    }

    const declineFriendRequest = async (friendRequestId) => {
        // Immediately remove from UI (optimistic update)
        setFriendRequests(prevRequests => 
            prevRequests.filter(request => 
                String(request.senderId._id || request.senderId) !== String(friendRequestId)
            )
        );
        
        setIsProcessing(true);
        try {
            const res = await fetch(`http://localhost:3000/users/${userId}/friend-requests/${friendRequestId}/decline`, {
                method: "PATCH",
                headers: {
                    Authorization: "Bearer " + localStorage.getItem("token")
                }
            });
            const data = await res.json();
            console.log("Decline friend request response:", data); // Debug log
            
            if (!res.ok) {
                // If request failed, refresh to get accurate state
                await getFriendRequests(true);
            }
        } catch (err) {
            console.error(err);
            // On error, refresh to get accurate state
            await getFriendRequests(true);
        } finally {
            setTimeout(() => setIsProcessing(false), 1000); // Keep processing for 1 second
        }
    }

    useEffect(() => {
        getFriendRequests();
        
        // added this to Check for new friend requests every 5 seconds
        const interval = setInterval(() => {
            getFriendRequests();
        }, 5000);

        // Cleanup interval on unmount
        return () => clearInterval(interval);
    }, [userId]);

    return (
        <div className="space-y-4">
            {friendRequests.length === 0 ? (
                <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="text-gray-400 mb-3">
                        <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 text-lg font-medium">No pending requests</p>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">You're all caught up!</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {friendRequests.map((friendRequest) => (
                        <div
                            key={friendRequest._id}
                            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5 hover:shadow-md transition-shadow"
                        >
                            <div className="flex items-center justify-between gap-4">
                                <Link
                                  to={`/profile/${friendRequest.senderId?.username}`}
                                  className="flex items-center gap-4 flex-1 min-w-0"
                                >
                                    <img
                                        src={friendRequest.senderId?.profile_picture || 'https://st3.depositphotos.com/6672868/13701/v/450/depositphotos_137014128-stock-illustration-user-profile-icon.jpg'}
                                        alt={friendRequest.senderId?.username}
                                        className="w-14 h-14 rounded-full object-cover border-2 border-purple-100"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                                            {friendRequest.senderId?.username}
                                        </p>
                                        <p className="text-sm text-gray-500">wants to be friends</p>
                                    </div>
                                </Link>
                                <div className="flex gap-2">
                                    <button 
                                        onClick={() => acceptFriendRequest(String(friendRequest.senderId._id || friendRequest.senderId))}
                                        className="px-5 py-2.5 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors shadow-sm"
                                    >
                                        Accept
                                    </button>
                                    <button 
                                        onClick={() => declineFriendRequest(String(friendRequest.senderId._id || friendRequest.senderId))}
                                        className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                                    >
                                        Decline
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

import NavBar from "../../components/NavBar";
import { useState, useEffect } from "react";
import Friends from "../../components/Friends";
import FriendRequests from "../../components/FriendRequests";
import { useNavigate } from "react-router-dom";

export function FriendsPage() {
    const userId = localStorage.getItem("userId");
    const [showFriends, setShowFriends] = useState(true);
    const [showFriendRequests, setShowFriendRequests] = useState(false);
    const navigate = useNavigate()

    useEffect(() => {
      const token = localStorage.getItem("token")
      if(!token){
        navigate("/")
      }
    }, [navigate])

    const handleClick = () => {
        setShowFriends(!showFriends);
        setShowFriendRequests(!showFriendRequests);
    }

    return (
        <div className="min-h-screen  dark:bg-slate-900">
            <NavBar />
            <div className="max-w-5xl mx-auto px-4 py-8">
                <h1 className="text-4xl font-bold text-gray-900 mb-8 dark:text-white">Manage Friends</h1>

                {/* Tab Navigation */}
                <div className="flex gap-2 mb-6 border-b border-gray-200">
                    <button
                        onClick={() => {
                            setShowFriends(true);
                            setShowFriendRequests(false);
                        }}
                        className={`px-6 py-3 font-semibold transition-all ${
                            showFriends
                                ? 'text-purple-600 border-b-2 border-purple-600'
                                : 'text-gray-600 dark:text-white hover:text-gray-500'
                        }`}
                    >
                        My Friends
                    </button>
                    <button
                        onClick={() => {
                            setShowFriends(false);
                            setShowFriendRequests(true);
                        }}
                        className={`px-6 py-3 font-semibold transition-all ${
                            showFriendRequests
                                ? 'text-purple-600 border-b-2 border-purple-600'
                                : 'text-gray-600 dark:text-white hover:text-gray-500'
                        }`}
                    >
                        Friend Requests
                    </button>
                </div>

                <div>
                    {showFriends ? <Friends loggedInUserId={userId} /> : <FriendRequests loggedInUserId={userId} />}
                </div>
            </div>
        </div>
    );
}

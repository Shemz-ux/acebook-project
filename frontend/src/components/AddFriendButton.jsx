import { useState, useEffect } from "react";

export default function AddFriendButton({ receiverId, currentUserId }) {
    const [friendshipStatus, setFriendshipStatus] = useState("none"); // none, pending, friends

    useEffect(() => {
        checkFriendshipStatus();

        // Poll for status updates every 5 seconds
        const interval = setInterval(() => {
            checkFriendshipStatus();
        }, 5000);

        return () => clearInterval(interval);
    }, [receiverId, currentUserId]);

    const checkFriendshipStatus = async () => {
        try {
            const token = localStorage.getItem("token");
            if (!token) return;

            // Get current user's data to check friendship status
            const res = await fetch(`http://localhost:3000/users/${currentUserId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            const data = await res.json();

            if (!data.user) return;

            if (data.user.friends?.some(friendId => String(friendId) === String(receiverId))) {
              setFriendshipStatus("friends");
              return;
            }

            if (data.user.friend_requests_sent?.some(r => String(r.receiverId) === String(receiverId))) {
              setFriendshipStatus("pending");
              return;
            }

            if (data.user.friend_requests_received?.some(r => String(r.senderId) === String(receiverId))) {
              setFriendshipStatus("incoming");
              return;
            }
            setFriendshipStatus("none");
        } catch (err) {
            console.error("Error checking friendship status:", err);
        }
    };

    const addFriend = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await fetch(`http://localhost:3000/users/${receiverId}/friend-requests`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    sender_id: currentUserId,
                    timestamp: Date.now()
                })
            });

            const data = await res.json();

            if (res.ok) {
                setFriendshipStatus("pending");
            } else {
                console.error("Failed to send friend request:", data.message);
            }
        } catch (err) {
            console.error("Error sending friend request:", err);
        }
    };

    const cancelFriendRequest = async () => {
      try{
        const token = localStorage.getItem("token")
        const res = await fetch(`http://localhost:3000/users/${currentUserId}/friend-requests/${receiverId}/cancel`, {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        if(res.ok) {
          setFriendshipStatus("none");
        } else {
          const data = await res.json();
          console.error("Failed to cancel friend request:", data.message);
        }
      } catch (err) {
        console.error("Error cancelling friend request", err);
      }
    }
    const acceptFriendRequest = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`http://localhost:3000/users/${currentUserId}/friend-requests/${receiverId}/accept`, {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.ok) setFriendshipStatus("friends");
        else {
          const data = await res.json();
          console.error("Failed to accept friend request:", data.message);
        }
      } catch (err) {
        console.error("Error accepting friend request", err);
      }
    };

    if (friendshipStatus === "friends") {
        return (
            <button
                className="w-full py-3.5 bg-green-600 text-white rounded-lg text-base font-semibold shadow-lg cursor-default"
                disabled
            >
                ✓ Friends
            </button>
        );
    }

    if (friendshipStatus === "pending") {
        return (
            <button
                className="w-full py-3.5 bg-gray-400 text-white rounded-lg text-base font-semibold shadow-lg hover:bg-gray-500"
                onClick={cancelFriendRequest}
            >
                ⏳ Pending... (Click to cancel)
            </button>
        );
    }
    if (friendshipStatus === "incoming") {
      return (
        <div className="flex gap-2">
          <button
            className="flex-1 py-3.5 bg-blue-600 text-white rounded-lg font-semibold shadow-lg hover:bg-blue-700"
            onClick={acceptFriendRequest}
          >
            Accept
          </button>
          <button
            className="flex-1 py-3.5 bg-red-600 text-white rounded-lg font-semibold shadow-lg hover:bg-red-700"
            onClick={cancelFriendRequest}
          >
            Decline
          </button>
        </div>
      );
    }

    return (
        <button
            className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-700 text-white rounded-lg text-base font-semibold transition-all shadow-lg shadow-purple-500/40 hover:-translate-y-0.5 hover:shadow-xl"
            onClick={addFriend}
        >
            + Add Friend
        </button>
    );
}

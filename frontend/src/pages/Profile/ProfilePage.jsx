import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getUser, getUserByUsername } from '../../services/users';
import { getUserPosts } from "../../services/posts"
import Post from "../../components/Post"
import NavBar from "../../components/NavBar";
import SettingsButton from "../../components/SettingsButton";
import AddFriendButton from "../../components/AddFriendButton";

export function ProfilePage() {
  const [user, setUser] = useState();
  const [userPosts, setUserPosts] = useState([])
  const [loading, setLoading] = useState();
  const [error, setError] = useState();
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [bioText, setBioText] = useState("");
  const [isEditingImage, setIsEditingImage] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const navigate = useNavigate();
  const { username: profileUsername } = useParams();

  const token = localStorage.getItem("token");
  let loggedInUserId = null;
  if (token) {
    const payload = JSON.parse(atob(token.split(".")[1]));
    console.log("JWT payload:", payload);
    loggedInUserId = payload.sub;
  }
  const [myProfile, setMyProfile] = useState(false)

  useEffect(() => {
    if (!token) {
      navigate("/")
      return;
    }
    async function fetchData() {
      try {
        setLoading(true)
        let data;
        if (!profileUsername) {
          data = await getUser(token)
          setMyProfile(true)
        } else {
          data = await getUserByUsername(profileUsername, token);
          console.log("Fetched user:", data.user)
          console.log("Fetched user ID:", data.user._id)
          console.log("Logged in user ID", loggedInUserId)
          setMyProfile(data.user._id.toString() === loggedInUserId?.toString());
        }
        if (!data || !data.user) {
          navigate("/");
          return;
        }
        setUser(data.user)
      } catch (err) {
        console.error(err)
        setError("Unable to load profile");
      } finally {
        setLoading(false)
      }
    }
    fetchData();
  }, [token, profileUsername, navigate, loggedInUserId]);
  useEffect(() => {
    if (!user) return;
    async function fetchPosts() {
      try{
        const data = await getUserPosts(user._id, token);
        setUserPosts(data.posts || []);
      } catch (err) {
        console.error("Failed to fetch posts:", err)
      }
    }
    fetchPosts()
  }, [user, token])

  const handleBioUpdate = async () => {
    try {
      const res = await fetch(`http://localhost:3000/users/${user._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ bio: bioText })
      });
      const data = await res.json();
      if (res.ok) {
        setUser({ ...user, bio: bioText });
        setIsEditingBio(false);
      }
    } catch (err) {
      console.error("Failed to update bio:", err);
    }
  };

  const handleImageUpdate = async () => {
    try {
      const res = await fetch(`http://localhost:3000/users/${user._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ profile_picture: imageUrl })
      });
      const data = await res.json();
      if (res.ok) {
        setUser({ ...user, profile_picture: imageUrl });
        setIsEditingImage(false);
      }
    } catch (err) {
      console.error("Failed to update profile picture:", err);
    }
  };

  if (loading) {
    return (
      <>
        <NavBar />
        <div className="min-h-screen flex items-center justify-center text-gray-700">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading profile...</p>
          </div>
        </div>
      </>
    )
}
  if (error) {
    return (
      <>
        <NavBar />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-600 text-lg">{error}</p>
            <button
              onClick={() => navigate("/posts")}
              className="mt-4 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Go to Feed
            </button>
          </div>
        </div>
      </>
    );
  }
  if (!user) {
    return;
  }
  const joinDate = new Date(user.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
  return (
    <>
      <NavBar />
      <div className="min-h-screen bg-white dark:bg-slate-900">
        {/* Profile Header Card */}
        <div className="bg-gradient-to-r from-purple-600 to-indigo-700 pt-20 pb-32">
          <div className="max-w-4xl mx-auto px-6">
            <div className="flex flex-col items-center">
              <div className="relative group">
                <img
                  src={
                    user.profile_picture ||
                    "https://st3.depositphotos.com/6672868/13701/v/450/depositphotos_137014128-stock-illustration-user-profile-icon.jpg"
                  }
                  alt="Profile"
                  className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-xl"
                />
                {myProfile && (
                  <button
                    onClick={() => {
                      setImageUrl(user.profile_picture || "");
                      setIsEditingImage(true);
                    }}
                    className="absolute bottom-0 right-0 bg-white text-purple-600 p-2 rounded-full shadow-lg hover:bg-purple-50 transition-colors"
                    title="Edit profile picture"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </button>
                )}
              </div>
              {myProfile ? (
                <h1 className="text-3xl font-bold text-white mt-4">
                  {user.first_name} {user.last_name}
                </h1>
              ) : (
                <h1 className="text-3xl font-bold text-white mt-4">
                  {user.username}
                </h1>
              )}
              <p className="text-purple-100 text-lg mt-1">@{user.username}</p>
            </div>
          </div>
        </div>

        {/* Profile Content */}
        <div className="max-w-4xl mx-auto px-6 -mt-20">
          {/* Info Card */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 mb-6">
            {/* Bio Section */}
            <div className="mb-6">
              {isEditingBio ? (
                <div className="space-y-3">
                  <textarea
                    value={bioText}
                    onChange={(e) => setBioText(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-300 transition-all resize-none"
                    rows="3"
                    placeholder="Write something about yourself..."
                    maxLength="200"
                  />
                  <div className="flex gap-2 justify-center">
                    <button
                      onClick={handleBioUpdate}
                      className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setIsEditingBio(false)}
                      className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  {user.bio ? (
                    <p className="text-gray-700 italic dark:text-white">"{user.bio}"</p>
                  ) : myProfile ? (
                    <p className="text-gray-400 italic dark:text-white">No bio yet</p>
                  ) : null}
                  {myProfile && (
                    <button
                      onClick={() => {
                        setBioText(user.bio || "");
                        setIsEditingBio(true);
                      }}
                      className="mt-2 text-purple-600 hover:text-purple-700 font-medium text-sm"
                    >
                      {user.bio ? "Edit bio" : "Add bio"}
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-center gap-12 py-4 border-t border-gray-200">
              <div className="text-center">
                <p className="text-xl font-bold text-gray-900 dark:text-white">{user.friends?.length || 0}</p>
                <p className="text-sm text-gray-600 dark:text-white">Friends</p>
              </div>
              <div className="text-center">
                <p className="text-xl font-bold text-gray-900 dark:text-white">{joinDate}</p>
                <p className="text-sm text-gray-600 dark:text-white">Joined</p>
              </div>
            </div>

            {/* Action Button */}
            <div className="mt-6">
              {myProfile ? (
                <div className="flex justify-center">
                  <SettingsButton />
                </div>
              ) : (
                <AddFriendButton receiverId={user._id} currentUserId={loggedInUserId} />
              )}
            </div>
          </div>

          {/* Posts Section */}
          <div className="mb-10">
            <h2 className="text-xl font-bold text-gray-900 mb-4 px-2">{myProfile && 'Your Posts'}</h2>
              {userPosts.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark: border-gray-700 p-12 text-center">
                  <div className="text-gray-400 mb-3">
                    <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                    </svg>
                  </div>
                  <p className="text-gray-600 text-lg font-medium dark:text-white">No posts yet</p>
                  <p className="text-gray-500 text-sm mt-1 dark:text-white">Share your first post!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {userPosts.map(post => (
                    <div key={post._id} className="max-w-2xl mx-auto">
                      <Post
                        post={post}
                        currentUserId={loggedInUserId}
                        onUpdate={(updated) => {
                          if (updated.deleted) {
                            setUserPosts(prev => prev.filter(p => p._id !== updated._id));
                          } else {
                            setUserPosts(prev =>
                              prev.map(p => (p._id === updated._id ? updated : p))
                            );
                          }
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}
          </div>
        </div>

        {/* Profile Picture Edit Modal */}
        {isEditingImage && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Update Profile Picture</h3>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-300 transition-all mb-4"
                placeholder="Enter image URL"
              />
              {imageUrl && (
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-2">Preview:</p>
                  <img
                    src={imageUrl}
                    alt="Preview"
                    className="w-32 h-32 rounded-full object-cover mx-auto border-4 border-gray-200"
                    onError={(e) => {
                      e.target.src = "https://st3.depositphotos.com/6672868/13701/v/450/depositphotos_137014128-stock-illustration-user-profile-icon.jpg";
                    }}
                  />
                </div>
              )}
              <div className="flex gap-3">
                <button
                  onClick={handleImageUpdate}
                  className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
                >
                  Save
                </button>
                <button
                  onClick={() => setIsEditingImage(false)}
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

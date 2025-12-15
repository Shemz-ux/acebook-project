import { useState, useEffect } from "react";
import { FaHeart, FaRegHeart, FaComment } from "react-icons/fa";
import { Link } from "react-router-dom";
import Comment from "./Comment";

function Post({ post, currentUserId, onUpdate }) {
  const userId = String(currentUserId);
  const [showComments, setShowComments] = useState(false)
  const [postState, setPostState] = useState({
    likes: post.likes || 0,
    likedBy: (post.likedBy || []).map(id => String(id)),
    comments: post.comments || 0
  });

  const liked = postState.likedBy.includes(userId);

  useEffect(() => {
    setPostState(prev => ({
      likes: post.likes,
      likedBy: (post.likedBy || []).map(id => String(id)),
      comments: post.comments
    }));
  }, [post]);

  async function toggleLike() {
    const token = localStorage.getItem("token");
    if (!token) return;

    const endpoint = liked ? "unlike" : "like";
    setPostState(prev => ({
      ...prev,
      likes: prev.likes + (liked ? -1 : 1),
      likedBy: liked
        ? prev.likedBy.filter(id => id !== userId)
        : [...prev.likedBy, userId]
    }));

    try {
      const res = await fetch(`http://localhost:3000/posts/${post._id}/${endpoint}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token
        }
      });

      const data = await res.json();
      if (data.post) {
        const normalized = data.post.likedBy.map(id => String(id));
        setPostState(prev => ({ ...prev, likes: data.post.likes, likedBy: normalized }));
        onUpdate?.({ ...data.post, likedBy: normalized });
      }
    } catch (err) {
      console.error("Like/unlike error:", err);

      setPostState(prev => ({
        ...prev,
        likes: prev.likes + (liked ? 1 : -1),
        likedBy: liked
          ? [...prev.likedBy, userId]
          : prev.likedBy.filter(id => id !== userId)
      }));
    }
  }

  async function handleDelete() {
    const confirmDelete = window.confirm("Are you sure you want to delete this post?");
    if (!confirmDelete) return;
    const token = localStorage.getItem("token");
    if (!token) return;
    try{
      const res = await fetch(`http://localhost:3000/posts/${post._id}`, {
        method: "DELETE",
        headers: { Authorization: "Bearer " + token }
      });
      const data = await res.json();
      if (res.ok) {
        onUpdate?.({ deleted: true, _id: post._id})
      } else {
        console.error("Delete failed:", data.message)
      }
    } catch (err) {
      console.error("Delete error", err)
    }
  }

  return (
    <>
      <div className="max-w-2xl mx-auto px-4 my-3">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md overflow-hidden border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between px-3 py-2">
            <div className="flex items-center">
              <img
                src={post.createdBy?.profile_picture || "https://st3.depositphotos.com/6672868/13701/v/450/depositphotos_137014128-stock-illustration-user-profile-icon.jpg"}
                alt={post.createdBy?.username || "User"}
                className="w-8 h-8 rounded-full mr-2 object-cover flex-shrink-0"
              />
              <div>
                <Link
                  to={`/profile/${post.createdBy?.username}`}
                  className="text-gray-800 dark:text-white font-semibold hover:underline"
                >
                  {post.createdBy?.username ? `@${post.createdBy.username}` : "Unknown user"}
                </Link>
                <p className="text-gray-500 dark:text-gray-200 text-xs">
                {new Date(post.created_at).toLocaleString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                  year: 'numeric',
                  minute: '2-digit',
                  hour12: true
                })}
              </p>
             </div>
            </div>
            {String(post.createdBy?._id) === String(currentUserId) && (
              <button
                onClick={handleDelete}
                className="text-red-500 hover:text-red-700 text-sm font-semibold"
              >
                Delete
              </button>
            )}
          </div>
        {post.image && (
          <div className="w-full aspect-square bg-gray-200 overflow-hidden">
            <img
              src={post.image}
              alt={post.caption || "Post image"}
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <div className="px-3 py-2 text-gray-800 dark:text-white text-left text-sm">
          {post.caption}
        </div>
        <div className="flex items-center px-3 py-2 space-x-4">
          <button onClick={toggleLike} className="flex items-center space-x-1 text-gray-700 hover:text-red-500 transition-colors">
            {liked ? <FaHeart className="text-red-500"/> : <FaRegHeart />}
            <span>{postState.likes}</span>
          </button>
          <button onClick={() => setShowComments(!showComments)} className="flex items-center space-x-1 text-gray-700 hover:text-blue-500 transition-colors">
            <FaComment />
            <span>{postState.comments}</span>
          </button>
        </div>

        {showComments && (
          <Comment
            postId={post._id}
            currentUserId={userId}
            onCommentsChange={(newCount) => setPostState(prev => ({ ...prev, comments: newCount }))}
          />
        )}
      </div>
    </div>
  </>
  );
}

export default Post;

import { useEffect, useState } from "react";
import { getComments, addComment, deleteComment } from "../services/comments";

export default function Comment({ postId, currentUserId, onCommentsChange }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingCommentIds, setDeletingCommentIds] = useState([]);

  useEffect(() => {
    async function loadComments() {
      try {
        const token = localStorage.getItem("token");
        const data = await getComments(postId, token);
        setComments(data.comments || []);
        onCommentsChange?.(data.comments?.length || 0)
      } catch (err) {
        console.error("Error loading comments:", err);
      } finally {
        setLoading(false);
      }
    }

    loadComments();
  }, [postId]);

  async function handleAddComment() {
    if (!newComment.trim()) return;
    setSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      const data = await addComment(postId, newComment, token);
      setComments((prev) => {
        const updated = [...prev, data.comment]
        onCommentsChange?.(data.comments)
        return updated;
      })
      setNewComment("");
    } catch (err) {
      console.error("Error adding comment:", err);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteComment(commentId) {
    if (!window.confirm("Are you sure you want to delete this comment?"))
      return;
    setDeletingCommentIds((prev) => [...prev, commentId]);
    const token = localStorage.getItem("token");
    try {
      const data = await deleteComment(commentId, token);
      setComments((prev) => {
        const updated = prev.filter((comment) => comment._id !== commentId);
        onCommentsChange?.(data.comments)
        return updated
      });
    } catch (err) {
      console.error("Error deleting comment:", err);
    } finally {
      setDeletingCommentIds((prev) => prev.filter((id) => id !== commentId));
    }
  }

  return (
    <div className="border-t border-gray-200 px-3 py-3">
      <h3 className="text-sm font-semibold mb-3 text-gray-700 dark:text-white">Comments</h3>

      {loading ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">No comments yet. Be the first to comment!</p>
      ) : (
        <div className="space-y-2 mb-3 max-h-60 overflow-y-auto">
          {comments.map((comment) => (
            <div
              key={comment._id}
              className="pb-2 border-b border-gray-100 last:border-0 flex gap-2"
            >
              <img
                src={comment.author?.profile_picture || "https://st3.depositphotos.com/6672868/13701/v/450/depositphotos_137014128-stock-illustration-user-profile-icon.jpg"}
                alt={comment.author?.username || "User"}
                className="w-8 h-8 rounded-full object-cover flex-shrink-0 mt-1"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  <p className="text-sm font-semibold text-gray-800 dark:text-white">
                    {comment.author?.username || "Anonymous"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {comment.created_at ? new Date(comment.created_at).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true
                    }) : ''}
                  </p>
                </div>
                <p className="text-sm text-gray-700 dark:!text-white break-words">{comment.text}</p>
              </div>
              {comment.author?._id === currentUserId && (
                <button
                  onClick={() => handleDeleteComment(comment._id)}
                  disabled={deletingCommentIds.includes(comment._id)}
                  className="text-red-500 text-xs flex-shrink-0 disabled:opacity-50 hover:text-red-700"
                >
                  {deletingCommentIds.includes(comment._id)
                    ? "Deleting..."
                    : "Delete"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2 mt-3">
        <input
          type="text"
          placeholder="Add a comment..."
          className="border border-gray-300 dark:text-white rounded-lg p-2 text-sm grow focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleAddComment()}
        />
        <button
          onClick={handleAddComment}
          disabled={submitting || !newComment.trim()}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors"
        >
          {submitting ? "Posting..." : "Post"}
        </button>
      </div>
    </div>
  );
}

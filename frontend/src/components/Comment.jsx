import { useEffect, useState } from "react";
import { getComments, addComment, deleteComment } from "../services/comments";

export default function Comment({ postId, onClose, currentUserId, onCommentsChange }) {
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
    <div className="bg-white w-full max-w-md rounded-xl p-4 shadow-lg relative">
      <button
        onClick={onClose}
        className="absolute top-2 right-3 text-xl font-bold"
      >
        ×
      </button>

      <h2 className="text-lg font-semibold mb-3">Comments</h2>

      {loading ? (
        <p>Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="text-gray-500">No comments yet.</p>
      ) : (
        <div className="space-y-3 max-h-80 overflow-y-auto">
          {comments.map((comment) => (
            <div
              key={comment._id}
              className="pb-2 border-b border-gray-200 flex justify-between items-start"
            >
              <div>
                <p className="text-gray-800">{comment.text}</p>
                <p className="text-xs text-gray-500">
                  By {comment.author?.username || "Anonymous"}
                </p>
              </div>
              {comment.author?._id === currentUserId && (
                <button
                  onClick={() => handleDeleteComment(comment._id)}
                  disabled={deletingCommentIds.includes(comment._id)}
                  className="text-red-500 text-sm ml-2 disabled:opacity-50"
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

      <div className="flex gap-2 mt-2">
        <input
          type="text"
          placeholder="Add a comment..."
          className="border rounded-lg p-2 grow"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
        />
        <button
          onClick={handleAddComment}
          disabled={submitting}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg disabled:opacity-50"
        >
          {submitting ? "Saving..." : "Post"}
        </button>
      </div>
    </div>
  );
}

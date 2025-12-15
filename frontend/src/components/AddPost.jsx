import { useState } from "react";
import { addPost } from '../services/posts';

function AddPost({ token, onPostCreated }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [caption, setCaption] = useState("");
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const newPost = {
        caption,
        ...(image.trim() && { image }), // Only include image if it's not empty
        likes: 0,
        comments: 0,
        created_at: new Date()
      };
      await addPost(newPost, token);
      window.location.reload();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <>
      {/* Clickable Input Field */}
      <div className="max-w-2xl mx-auto px-4 mb-6 mt-10">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div 
            onClick={() => setIsModalOpen(true)}
            className="w-full px-4 py-3 bg-gray-100 text-gray-500 rounded-full cursor-pointer hover:bg-gray-200 transition-colors text-left"
          >
            What's on your mind?
          </div>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Create Post</h2>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setError("");
                }}
                className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
              >
                ×
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <textarea
                  id="caption"
                  placeholder="What's on your mind?"
                  value={caption}
                  onChange={(event) => setCaption(event.target.value)}
                  rows="4"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-base transition-all outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100 resize-none"
                  required
                  autoFocus
                />

                <input
                  id="image"
                  type="text"
                  placeholder="Image URL (optional)"
                  value={image}
                  onChange={(event) => setImage(event.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-base transition-all outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                />

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-700 text-white rounded-lg text-base font-semibold cursor-pointer transition-all shadow-lg shadow-purple-500/40 hover:shadow-xl hover:shadow-purple-500/50 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  {loading ? "Posting..." : "Share Post"}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
export default AddPost;

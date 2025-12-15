import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import Post from "../../components/Post";
import NavBar from "../../components/NavBar";

function decodeJWT(token) {
    if (!token) return null;
    const payload = token.split(".")[1];
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
        atob(base64)
            .split("")
            .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
            .join("")
    );
    return JSON.parse(json);
}

export function PostPage() {
    const { postId } = useParams();

    const [post, setPost] = useState(null);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState("");

    const token = localStorage.getItem("token");
    const decoded = token ? decodeJWT(token) : null;
    const currentUserId = decoded?.sub;

    useEffect(() => {
        const fetchData = async () => {
            const postRes = await fetch(`http://localhost:3000/posts/${postId}`, {
                headers: { Authorization: "Bearer " + token },
            });
            const postData = await postRes.json();
            setPost(postData.post);

            const commentsRes = await fetch(
                `http://localhost:3000/posts/${postId}/comments`,
                {
                    headers: { Authorization: "Bearer " + token },
                }
            );
            const commentsData = await commentsRes.json();
            setComments(commentsData.comments);
        };

        if (token) {
            fetchData();
        }
    }, [postId, token]);

    if (!post) return null;

    const handleDeleteComment = async (commentId) => {
        if (!token) return;

        await fetch(`http://localhost:3000/posts/comments/${commentId}`, {
            method: "DELETE",
            headers: {
                Authorization: "Bearer " + token,
            },
        });

        setComments((prev) => prev.filter((c) => c._id !== commentId));
    };

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim() || !token) return;

        const res = await fetch(
            `http://localhost:3000/posts/${postId}/comments`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: "Bearer " + token,
                },
                body: JSON.stringify({ text: newComment }),
            }
        );

        const data = await res.json(); // { comment }
        if (data.comment) {
            setComments((prev) => [...prev, data.comment]);
            setNewComment("");
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:!bg-slate-800">
            <NavBar />
            <div className="max-w-2xl mx-auto mt-6 px-4">
                {/* The <Post /> component MUST be styled internally for dark mode */}
                <Post post={post} currentUserId={currentUserId} />

                {/* <div className="mt-6 dark:bg-slate-800"> */}
                <div className="mt-6 p-4 rounded-lg bg-white dark:bg-gray-800 shadow border border-gray-200 dark:border-gray-700">
                    <h3 className="font-semibold mb-2 **dark:text-white**">Comments</h3>

                    {comments.length === 0 ? (
                        <p className="text-sm text-gray-500 **dark:text-gray-400**">No comments yet.</p>
                    ) : (
                        <ul className="space-y-2">
                            {comments.map((c) => (
                                <li
                                    key={c._id}
                                    // Added minimal dark text color to list item
                                    className="flex justify-between items-center text-sm **dark:text-gray-300** py-1"
                                >
                                    <span>{c.text}</span>

                                    {String(c.author) === String(currentUserId) && (
                                        <button
                                            onClick={() => handleDeleteComment(c._id)}
                                            className="text-xs text-red-500 hover:underline **dark:text-red-400**"
                                        >
                                            Delete
                                        </button>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}

                    <form onSubmit={handleAddComment} className="mt-4 flex gap-2">
                        <input
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="Write a comment…"
                            // Minimal dark styling for input background, border, and text
                            className="flex-1 border **border-gray-300 dark:border-gray-600** rounded px-2 py-1 text-sm **bg-white dark:bg-gray-700 dark:text-white**"
                        />
                        <button
                            type="submit"
                            className="text-sm bg-blue-500 text-white px-3 py-1 rounded"
                        >
                            Comment
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

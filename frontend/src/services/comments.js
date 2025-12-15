// services/comments.js
const API_URL = "http://localhost:3000"; // or your prefix if you have one

export async function getComments(postId, token) {
  const res = await fetch(`${API_URL}/posts/${postId}/comments`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.json();
}

export async function addComment(postId, text, token) {
  const res = await fetch(`${API_URL}/posts/${postId}/comments`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ text })
  });
  return await res.json();
}

export async function deleteComment(commentId, token) {
  const res = await fetch(`${API_URL}/comments/${commentId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) {
    throw new Error ("Failed to delete comment")
  }
  return await res.json();
}

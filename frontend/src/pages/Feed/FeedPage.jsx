import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getFriendsPosts } from "../../services/posts";
import Post from "../../components/Post";
import NavBar from "../../components/NavBar";
import AddPost from "../../components/AddPost";

export function FeedPage() {
  const [posts, setPosts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if(!token) {
      navigate("/")
      return;
    }
    getFriendsPosts(token)
      .then((data) => {
        if (!data || !data.posts) {
          navigate("/")
          return;
        }

        setPosts(data.posts);
        if (data.token) {
          localStorage.setItem("token", data.token);
        }
      })
  }, [navigate]);

  function decodeJWT(token) {
    if (!token) return null;
    const payload = token.split(".")[1]; // middle part of the JWT
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/"); // fix base64url
    const json = decodeURIComponent(
      atob(base64)
        .split("")
        .map(c => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    // console.log(JSON.parse(json))
    return JSON.parse(json);
  }

  const token = localStorage.getItem("token");
  let currentUserId = null;
  if (token) {
    const decoded = decodeJWT(token);
    currentUserId = decoded.sub;
  }
  if (!token) {
    navigate("/");
    return;
  }

  return (
    <>
      <NavBar />
      <AddPost token={token} />
      <div className="feed mt-10" role="feed">
        {posts.length === 0 ? (
          <div className="text-center text-gray-500 mt-10">
            Add friends to view their posts
          </div>
        ) : (
          posts.map((post) => (
            <Post
              post={post}
              key={post._id}
              currentUserId={currentUserId}
              onUpdate={(updated) => {
                if (updated.deleted) {
                  setPosts((prev) => prev.filter((p) => p._id !== updated._id));
                } else {
                  setPosts((prev) =>
                    prev.map((p) => (p._id === updated._id ? updated : p))
                  );
                }
              }}
            />
          ))
        )}
      </div>
    </>
  );
}

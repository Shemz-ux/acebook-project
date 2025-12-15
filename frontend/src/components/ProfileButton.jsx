import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getUser } from "../services/users";


function ProfileButton() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const [username, setUsername] = useState();
  useEffect(() => {
    async function fetchData() {
      if (!token) return;
      try {
        const data = await getUser(token)
        if (data?.user) {
          setUsername(data.user.username)
        }
      } catch (err) {
        console.error("failed to fetch user")
      }
    }
    fetchData()
  }, [token]);
  
  async function profile() {
    try {
      const data = await getUser(token);
      if (data?.user?.username) {
        navigate(`/profile/${data.user.username}`);
      }
    } catch (err) {
      console.error("Failed to fetch user for navigation");
      if (username) {
        navigate(`/profile/${username}`);
      }
    }
  }

  return (
    <button 
      onClick={profile}
      className="flex items-center justify-center w-10 h-10 text-gray-600 hover:text-purple-600 hover:bg-white rounded-full transition-all shadow-sm hover:shadow-md"
      title="Profile"
    >
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    </button>
  );
}

export default ProfileButton

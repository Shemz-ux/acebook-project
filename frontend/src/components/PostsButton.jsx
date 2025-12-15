import { useNavigate } from "react-router-dom";

function Posts() {
  const navigate = useNavigate();

  function postbutton() {
    navigate("/posts");
  }

  return (
    <button 
      onClick={postbutton}
      className="flex items-center justify-center w-10 h-10 text-gray-600 hover:text-purple-600 hover:bg-white rounded-full transition-all shadow-sm hover:shadow-md"
      title="Home Feed"
    >
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    </button>
  );
}

export default Posts;

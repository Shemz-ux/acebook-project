import { useNavigate } from "react-router-dom";

function FriendsButton() {
    const navigate = useNavigate();

    function friends() {
        navigate("/friends");
    }

    return (
        <button 
            onClick={friends}
            className="flex items-center justify-center w-10 h-10 text-gray-600 hover:text-purple-600 hover:bg-white rounded-full transition-all shadow-sm hover:shadow-md"
            title="Friends"
        >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
        </button>
    );
}

export default FriendsButton
import { useNavigate } from "react-router-dom";
import ProfileButton from "./ProfileButton";
import LogoutButton from "./LogoutButton";
import PostsButton from "./PostsButton"
import SearchBar from "./SearchBar";
import FriendsButton from "./FriendsButton";
import SettingsButton from "./SettingsButton";

export default function NavBar() {
    const navigate = useNavigate();

    return (
        <nav className="sticky top-0 z-50 w-full bg-white dark:bg-slate-900 shadow-md">
            <div className="w-full px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <div 
                        onClick={() => navigate("/posts")} 
                        className="flex items-center cursor-pointer group min-w-fit"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-md group-hover:shadow-lg group-hover:scale-105 transition-all duration-300">
                                <span className="text-white font-bold text-xl">A</span>
                            </div>
                            <span className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent tracking-tight">
                                Acebook
                            </span>
                        </div>
                    </div>

                    {/* Center - Search Bar */}
                    <div className="flex-1 max-w-2xl mx-8">
                        <SearchBar />
                    </div>

                    {/* Right - Navigation Buttons */}
                    <div className="flex items-center gap-2 min-w-fit bg-gray-50 dark:bg-slate-800 rounded-full px-2 py-2">
                        <PostsButton />
                        <FriendsButton />
                        <ProfileButton />
                        <SettingsButton />
                        <LogoutButton />
                    </div>
                </div>
            </div>
        </nav>
    );
};

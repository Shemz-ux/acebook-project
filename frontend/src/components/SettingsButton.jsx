import { useNavigate } from "react-router-dom";
import { Settings } from "lucide-react";

function SettingsButton() {
  const navigate = useNavigate();

  function settings() {
    navigate("/settings");
  }

  return (
    <button
      onClick={settings}
      className="flex items-center justify-center w-10 h-10 text-gray-600 hover:text-purple-600 hover:bg-white rounded-full transition-all shadow-sm hover:shadow-md"
      title="Settings"
    >
      <Settings size={20} strokeWidth={2} />
    </button>
  );
}

export default SettingsButton;

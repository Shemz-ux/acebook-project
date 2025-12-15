import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getUser, updateUser, deleteUserAccount } from '../../services/users';
import NavBar from '../../components/NavBar'
export function SettingsPage() {
  const [user, setUser] = useState({});
  const [formData, setFormData] = useState({ first_name: "", last_name: "", username: "", email: "", dob: "", password: "", current_password: "", profile_picture: "" });
  const [passwordError, setPasswordError] = useState("");
  const navigate = useNavigate();
  const [dark, setDark] = useState(
    localStorage.getItem("darkMode") === "true"
  );
  const [error, setError] = useState("")
  const [emailError, setEmailError] = useState("")
  const [dobError, setDobError] = useState("")
  const [passwordValidationError, setPasswordValidationError] = useState("");

  function isValidEmail(email) {
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/;
    return emailRegex.test(email);
  }

  function isValidDOB(dob) {
    if (!dob) return false;
    const today = new Date();
    const birthDate = new Date(dob);
    if (isNaN(birthDate.getTime())) return false;
    if (birthDate > today) return false;

    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    const dayDiff = today.getDate() - birthDate.getDate();

    if (age < 13 || (age === 13 && (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)))) {
      return false;
    }
    return true;
  }

  function isValidPassword(password) {
    const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,}$/;
    return passwordRegex.test(password);
  }

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      navigate("/")
      return;
    }
    getUser(token).then((data) => {
      if (!data || !data.user) {
        navigate("/");
        return;
      }
      setUser(data.user);
      setFormData({
        first_name: data.user.first_name || "",
        last_name: data.user.last_name || "",
        username: data.user.username || "",
        email: data.user.email || "",
        dob: data.user.dob || "",
        password: "",
        current_password: "",
        profile_picture: data.user.profile_picture || "",
      });
      if (data.token) {
        localStorage.setItem("token", data.token);
      }
    });
  }, [navigate]);

  /* Dark mode use effect */
  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [dark]);

  function handleToggle() {
    const newValue = !dark;
    setDark(newValue);
    localStorage.setItem("darkMode", newValue);
  }
  /* End of Dark mode use effect */

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handleDeleteAccount = async () => {
    const confirmation = window.confirm("Are you sure you want to permanently delete your account? This cannot be undone");
    if (!confirmation) return;
    const token = localStorage.getItem("token");
    if(!token) {
      navigate("/")
      return;
    }
    try{
      await deleteUserAccount(user._id, token)
      localStorage.removeItem("token")
      navigate("/")
    } catch(err) {
      console.error(err)
      setError("Failed to delete account")
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setPasswordError("");

    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/")
      return;
    }
    if(!isValidEmail(formData.email)) {
      setEmailError("Please enter a valid email address")
      return;
    }
    if(!isValidDOB(formData.dob)) {
      setDobError("Birthdate must be 13 years or older, and not in the future")
      return;
    }
    if(formData.password.trim() !== "") {
      if(!isValidPassword(formData.password)) {
        setPasswordValidationError("Password must be at least 8 characters and contain an uppercase, lowercase and a number")
        return;
      }
      if(!formData.current_password) {
        setPasswordError("Please enter your current password")
        return;
      }

      // Verify current password with backend
      try {
        const verifyResponse = await fetch(`http://localhost:3000/users/verify-password`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            userId: user._id,
            currentPassword: formData.current_password
          })
        });

        const verifyData = await verifyResponse.json();

        if (!verifyData.valid) {
          setPasswordError("Current password is incorrect");
          return;
        }
      } catch (err) {
        setPasswordError("Failed to verify current password");
        return;
      }
    }

    // Remove current_password from data sent to update
    const { current_password, ...dataToUpdate } = formData;
    const updated = await updateUser(token, user._id, dataToUpdate);
    console.log("Updated response: ", updated);
    if (updated?.user) {
      setUser(updated.user);
      setFormData(prev => ({ ...prev, password: "", current_password: "" }));
      setError("Your profile has been updated")
    }
  };

  const handleCancel = () => {
    setPasswordError("");
    setFormData({
      first_name: user.first_name || "",
      last_name: user.last_name || "",
      username: user.username || "",
      email: user.email || "",
      dob: user.dob || "",
      password: "",
      current_password: "",
      profile_picture: user.profile_picture || "",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <NavBar />

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Account Settings</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage your profile information and preferences</p>
        </div>

        {error && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-5 text-sm text-center">
            {error}
          </div>
        )}
        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden
        dark:bg-gray-800 dark:border-gray-700 dark:shadow-xl dark:shadow-slate-800/50">
          <div className="bg-gradient-to-r from-purple-600 to-indigo-700 px-8 py-12 text-center">
            <div className="inline-block relative">
              <img
                src={user.profile_picture || "https://st3.depositphotos.com/6672868/13701/v/450/depositphotos_137014128-stock-illustration-user-profile-icon.jpg"}
                alt="Profile picture"
                className="w-32 h-32 rounded-full border-4 border-white shadow-lg object-cover"
              />
            </div>
            <h2 className="text-2xl font-bold text-white mt-4">{formData.username || 'User'}</h2>
            <p className="text-purple-100 text-sm">{formData.email}</p>
          </div>

          {/* Dark mode */}
          <div className="pt-8 pl-8 pr-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200 text-left
                dark:text-white dark:border-gray-700">
                  Display
                </h3>
                <div className="space-y-4">
                  <div className="mt-4 flex items-center gap-8">
                    <label className="text-lg dark:text-gray-300">Dark Mode</label>

                    <button
                      onClick={handleToggle}
                      className={`w-14 h-7 rounded-full p-1 transition ${dark ? "bg-purple-600" : "bg-gray-400"
                        }`}
                    >
                      <div
                        className={`h-5 w-5 bg-white rounded-full transition ${dark ? "translate-x-7" : ""
                          }`}
                      ></div>
                    </button>
                  </div>
                </div>
              </div>

          {/* Form Section */}
          <form onSubmit={handleSubmit} className="p-8">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200 text-left
                              dark:text-white dark:border-gray-700">
                  Personal Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="first_name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-left">
                      First Name
                    </label>
                    <input
                      type="text"
                      id="first_name"
                      name="first_name"
                      value={formData.first_name}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all outline-none
                                 bg-white text-gray-900
                                 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="Enter first name"
                    />
                  </div>
                  <div>
                    <label htmlFor="last_name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-left">
                      Last Name
                    </label>
                    <input
                      type="text"
                      id="last_name"
                      name="last_name"
                      value={formData.last_name}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all outline-none
                                 bg-white text-gray-900
                                 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="Enter last name"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200 text-left  dark:text-white dark:border-gray-700">
                  Account Details
                </h3>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2 text-left
                    dark:text-gray-300">
                      Username
                    </label>
                    <input
                      type="text"
                      id="username"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all outline-none
                                 bg-white text-gray-900
                                 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="Enter username"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-left">
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all outline-none
                                 bg-white text-gray-900
                                 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="Enter email address"
                    />
                    {emailError && (
                      <p className="text-red-500 text-sm mt-1">{emailError}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="dob" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-left">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      id="dob"
                      name="dob"
                      value={formData.dob}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all outline-none
                                 bg-white text-gray-900
                                 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                    {dobError && (
                      <p className="text-red-500 text-sm mt-1">{dobError}</p>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200 text-left
                dark:text-white dark:border-gray-700">
                  Security
                </h3>

                {passwordError && (
                  <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {passwordError}
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label htmlFor="current_password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-left">
                      Current Password
                    </label>
                    <input
                      type="password"
                      id="current_password"
                      name="current_password"
                      value={formData.current_password}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all outline-none
                                 bg-white text-gray-900
                                 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="Required to change password"
                    />
                  </div>
                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-left">
                      New Password
                    </label>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Leave blank to keep current password"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all outline-none
                                 bg-white text-gray-900
                                 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                    {passwordValidationError && (
                      <p className="text-red-500 text-sm mt-1">{passwordValidationError}</p>
                    )}
                    <p className="text-xs text-gray-500 mt-2">
                      Enter current password above to change your password
                    </p>
                  </div>
                </div>
              </div>
            </div>



            {/* Buttons */}
            <div className="flex items-center justify-end gap-4 mt-8 pt-6 border-t border-gray-200">
              <button type="button"
                onClick={handleDeleteAccount}
                className="px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-all"
              >
                Delete Account
              </button>
            <div className="flex items-center justify-end gap-4 mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
              <button
                type="button"
                onClick={handleCancel}
                className="px-6 py-3 text-gray-700 bg-gray-100 rounded-lg font-medium hover:bg-gray-200 transition-colors
                dark:text-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-700 text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-purple-500/50 transition-all dark:hover:shadow-purple-800/50"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

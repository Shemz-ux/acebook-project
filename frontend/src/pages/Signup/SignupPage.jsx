import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";

import { signup } from "../../services/authentication";

export function SignupPage() {
  const [first_name, setFirstName] = useState("");
  const [last_name, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [dob, setDob] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token")
    if(token) {
      navigate("/posts")
    }
  }, [navigate])

  function isValidEmail(email) {
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/;
    return emailRegex.test(email)
  }

  function isValidDOB(dob) {
    if (!dob) return false
    const today = new Date();
    const birthDate = new Date(dob)
    if(isNaN(birthDate.getTime())) return false
    if(birthDate > today) return false
    const age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    const dayDiff = today.getDate() - birthDate.getDate()
    if (age < 13 || (age === 13 && (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)))) {
      return false
    }
    return true
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    // Basic validation
    if (!first_name || !last_name || !username || !dob || !email || !password) {
      setError("All fields are required");
      setIsLoading(false);
      return;
    }
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address")
      setIsLoading(false)
      return;
    }
    if(!isValidDOB(dob)){
      setError('Please enter a valid date of birth')
      setIsLoading(false)
      return;
    }
    const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(password)) {
      setError("Password must be at least 8 characters and include uppercase, lowercase and a number")
      setIsLoading(false)
      return;
    }

    try {
      await signup(first_name, last_name, username, dob, email, password);
      navigate("/");
    } catch (err) {
      console.error(err);
      setError("")
      const msg = err.responseJson?.message || err.message || "Failed to sign up"
      if(msg) {
        if (msg.includes("Username")) {
          setUsernameError(msg);
          setEmailError("")
        } else if (msg.includes("Email")) {
          setEmailError(msg);
          setUsernameError("")
        } else {
          setError(msg);
          setEmailError("")
          setUsernameError("")
        }
      } else {
        setError(err.message || "Failed to sign up. Please try again.");
      }
      setIsLoading(false);
    }
  }

  function handleFirstNameChange(event) {
    setFirstName(event.target.value);
  }
  function handleLastNameChange(event) {
    setLastName(event.target.value);
  }
  function handleUsernameChange(event) {
    setUsername(event.target.value);
  }
  function handleDobChange(event) {
    setDob(event.target.value);
  }
  function handleEmailChange(event) {
    setEmail(event.target.value);
  }

  function handlePasswordChange(event) {
    setPassword(event.target.value);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br p-5">
      <div className="bg-white rounded-2xl shadow-2xl p-10 w-full max-w-lg animate-[slideUp_0.5s_ease-out]">
        <h2 className="text-3xl font-bold text-gray-900 text-center mb-2">Create Your Account</h2>
        <p className="text-center text-gray-600 text-sm mb-6">Join Acebook today</p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-5 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label htmlFor="first_name" className="font-semibold text-sm text-gray-700">
                First Name
              </label>
              <input
                id="first_name"
                type="text"
                value={first_name}
                onChange={handleFirstNameChange}
                placeholder="Enter your first name"
                className="px-4 py-3 border-2 border-gray-200 rounded-lg text-base transition-all outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="last_name" className="font-semibold text-sm text-gray-700">
                Last Name
              </label>
              <input
                id="last_name"
                type="text"
                value={last_name}
                onChange={handleLastNameChange}
                placeholder="Enter your last name"
                className="px-4 py-3 border-2 border-gray-200 rounded-lg text-base transition-all outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="username" className="font-semibold text-sm text-gray-700">
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={handleUsernameChange}
              placeholder="Choose a username"
              className="px-4 py-3 border-2 border-gray-200 rounded-lg text-base transition-all outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
              required
            />
            {usernameError && <p className="text-red-500">{usernameError}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="dob" className="font-semibold text-sm text-gray-700">
              Date of Birth
            </label>
            <input
              id="dob"
              type="date"
              value={dob}
              onChange={handleDobChange}
              className="px-4 py-3 border-2 border-gray-200 rounded-lg text-base transition-all outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
              required
            />
            {dob && (
              <p className={`text-xs mt-1 ${isValidDOB(dob) ? "text-green-600" : "text-red-500"}`}>
                {isValidDOB(dob) ? "Valid date of birth" : "You must be at least 13 years old and not in the future"}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="font-semibold text-sm text-gray-700">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={handleEmailChange}
              placeholder="your.email@example.com"
              className="px-4 py-3 border-2 border-gray-200 rounded-lg text-base transition-all outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
              required
            />
            {emailError && <p className="text-red-500">{emailError}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="password" className="font-semibold text-sm text-gray-700">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={handlePasswordChange}
              placeholder="Create a strong password"
              className="px-4 py-3 border-2 border-gray-200 rounded-lg text-base transition-all outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
              required
            />
            <div className="text-xs text-gray-600 mt-1">
              <p className={password.length >= 8 ? "text-green-600" : "text-red-500"}>
                • At least 8 characters
              </p>
              <p className={/[A-Z]/.test(password) ? "text-green-600" : "text-red-500"}>
                • One uppercase letter
              </p>
              <p className={/[a-z]/.test(password) ? "text-green-600" : "text-red-500"}>
                • One lowercase letter
              </p>
              <p className={/\d/.test(password) ? "text-green-600" : "text-red-500"}>
                • One number
              </p>
            </div>
          </div>

          <button
            role="submit-button"
            id="submit"
            type="submit"
            className="mt-2 py-3.5 bg-gradient-to-r from-purple-600 to-indigo-700 text-white rounded-lg text-base font-semibold cursor-pointer transition-all shadow-lg shadow-purple-500/40 hover:shadow-xl hover:shadow-purple-500/50 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        <p className="text-center mt-6 text-gray-600 text-sm">
          Already have an account?{" "}
          <Link to="/" className="text-purple-600 font-semibold hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}

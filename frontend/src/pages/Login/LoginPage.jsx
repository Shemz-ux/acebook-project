import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { login } from "../../services/authentication";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token")
    if(token){
      navigate("/posts")
    }
  }, [navigate])

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    // Basic validation
    if (!email || !password) {
      setError("All fields are required");
      setIsLoading(false);
      return;
    }

    try {
      const data = await login(email, password);
      localStorage.setItem("token", data.token);
      localStorage.setItem("userId", data.user_id);
      navigate("/posts");
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to log in. Please check your credentials.");
      setIsLoading(false);
    }
  }

  function handleEmailChange(event) {
    setEmail(event.target.value);
  }

  function handlePasswordChange(event) {
    setPassword(event.target.value);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br p-3">
      <div className="bg-white rounded-2xl shadow-2xl p-14 w-full max-w-4xl animate-[slideUp_0.5s_ease-out]">
        <h2 className="text-3xl font-bold text-gray-900 text-center mb-2">Welcome!</h2>
        <p className="text-center text-gray-600 text-sm mb-6">Log in to your Acebook account</p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-5 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5 max-w-2xl mx-auto">
          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="font-semibold text-sm text-gray-700">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={handleEmailChange}
              placeholder="email@example.com"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-base transition-all outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
              required
            />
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
              placeholder="Enter your password"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-base transition-all outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
              required
            />
          </div>

          <button
            role="submit-button"
            id="submit"
            type="submit"
            className="w-full mt-2 py-3.5 bg-gradient-to-r from-purple-600 to-indigo-700 text-white rounded-lg text-base font-semibold cursor-pointer transition-all shadow-lg shadow-purple-500/40 hover:shadow-xl hover:shadow-purple-500/50 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? "Logging in..." : "Log In"}
          </button>
        </form>

        <p className="text-center mt-6 text-gray-600 text-sm">
          Don't have an account?{" "}
          <Link to="/signup" className="text-purple-600 font-semibold hover:underline">
            Sign up
          </Link>
        </p>

        <p className="text-center mt-4 text-gray-600 text-sm">
          Forgot password?{" "}
          <Link to="/forgot" className="text-purple-600 font-semibold hover:underline">
            Forgot password
          </Link>
        </p>
      </div>
    </div>
  );
}

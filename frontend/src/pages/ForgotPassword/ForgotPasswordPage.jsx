import { useState } from "react";
import { requestPasswordReset } from "../../services/passwordReset";
import { Link } from "react-router-dom";

export function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setMessage("");
        setError("");
        setIsLoading(true);

        try {
            const data = await requestPasswordReset(email);
            setMessage(data.message);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false) //re-enables the button when the request is complete
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-linear-to-br p-3">
            <div className="bg-white rounded-2xl shadow-2xl p-14 w-full max-w-4xl animate-[slideUp_0.5s_ease-out]">
                
                <h2 className="text-3xl font-bold text-gray-900 text-center mb-2">Forgot your password?</h2>
                <p className="text-center text-gray-600 text-sm mb-6">
                    Enter your email to receive a password reset link.
                </p>
                
                {/* Status Message Display (Combined Error and Success Styling) */}
                {(error || message) && (
                    <div className={`border px-4 py-3 rounded-lg mb-5 text-sm text-center ${
                        error 
                            ? 'bg-red-50 border-red-200 text-red-700' 
                            : 'bg-green-50 border-green-200 text-green-700'
                    }`}>
                        {/* Display the specific error or success message */}
                        {error || message}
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
                            placeholder="email@example.com" 
                            onChange={e => setEmail(e.target.value)}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-base transition-all outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                            required
                            disabled={isLoading}
                        />
                    </div>
                    
                    <button 
                        type="submit" 
                        className="w-full mt-2 py-3.5 bg-linear-to-r from-purple-600 to-indigo-700 text-white rounded-lg text-base font-semibold cursor-pointer transition-all shadow-lg shadow-purple-500/40 hover:shadow-xl hover:shadow-purple-500/50 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed"
                        disabled={isLoading}
                    >
                        {isLoading ? "Sending link..." : "Send Reset Link"}
                    </button>
                </form>

                {/* Back to Login Link */}
                <p className="text-center mt-6 text-gray-600 text-sm">
                    Remembered your password?{" "}
                    <Link to="/" className="text-purple-600 font-semibold hover:underline">
                        Back to Login
                    </Link>
                </p>
            </div>
        </div>
    );
}
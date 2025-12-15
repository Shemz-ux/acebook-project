import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { resetPassword } from "../../services/passwordReset";
import { useNavigate } from "react-router-dom";

export function ResetPasswordPage() {
    const { token } = useParams();
    const [newPassword, setNewPassword] = useState("");
    const [confirmNewPassword, setConfirmNewPassword] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState(""); // Added error state for robust feedback
    const [isLoading, setIsLoading] = useState(false); // Added loading state for button
    const [isFormVisible, setIsFormVisible] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        let timerId; //variable to hold the ID of the setTimeout

        if (message && message.includes("success")){
            setIsFormVisible(false);
            const delayTime = 3000; // 3 seconds
            
            timerId = setTimeout(() => {
                navigate("/"); //Perform navigation after delay
            }, delayTime);
        }
        //clean up function
        return ()=> {
            if (timerId) {
                clearTimeout(timerId);
            }
        }
    }, [message, navigate])


    async function handleSubmit(e) {
        e.preventDefault();
        setIsLoading(true);

        //password strength check 8 or more chars, one digit, at least one uppercase, at least one lowercase
        const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,}$/;
        if (!passwordRegex.test(newPassword) || !passwordRegex.test(confirmNewPassword)) {
        setError("Password must be at least 8 characters and include uppercase, lowercase and a number")
        setIsLoading(false)
        return;
        }

        //password match check
        if (newPassword !== confirmNewPassword){
            setError("Passwords do not match. Please re-enter same password.");
            setIsLoading(false);
            return;
        }

        //API call 
        try {
            const res = await resetPassword(token, newPassword);
            setMessage(res.message);
            setError(""); //clears Error state on successful API request
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }
    

    return (
        // Outer container (Full-screen centering and background gradient)
        <div className="min-h-screen flex items-center justify-center bg-linear-to-br p-3">
            {/* Inner container (White card, shadow, padding, max-width) */}
            {/* We use a max-w-md to make the reset form slightly narrower than the login page */}
            <div className="bg-white rounded-2xl shadow-2xl p-14 w-full max-w-md animate-[slideUp_0.5s_ease-out]">
                
                <h2 className="text-3xl font-bold text-gray-900 text-center mb-2">Set New Password</h2>
                <p className="text-center text-gray-600 text-sm mb-6">
                    Please enter and confirm your new password.
                </p>
                
                {/* Status Message Display (Using combined error/success styling) */}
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
                
                {isFormVisible && (
                    <form onSubmit={handleSubmit} className="flex flex-col gap-5 max-w-md mx-auto">
                    
                        <div className="flex flex-col gap-2">
                            <label htmlFor="new-password" className="font-semibold text-sm text-gray-700">
                                New Password
                            </label>
                            <input
                                id="password"
                                type="password" 
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Enter new password"
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-base transition-all outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                                required
                                disabled={isLoading}
                            />
                            <div className="text-xs text-gray-600 mt-1">
                                <p className={newPassword.length >= 8 ? "text-green-600" : "text-red-500"}>
                                    • At least 8 characters
                                </p>
                                <p className={/[A-Z]/.test(newPassword) ? "text-green-600" : "text-red-500"}>
                                    • One uppercase letter
                                </p>
                                <p className={/[a-z]/.test(newPassword) ? "text-green-600" : "text-red-500"}>
                                    • One lowercase letter
                                </p>
                                <p className={/\d/.test(newPassword) ? "text-green-600" : "text-red-500"}>
                                    • One number
                                </p>
                                <p className={newPassword === confirmNewPassword ? "text-green-600" : "text-red-500"}>
                                    • Password matches
                                </p>
                            </div>
                            <label htmlFor="confirm-new-password" className="font-semibold text-sm text-gray-700 mt-4">
                                Confirm New Password
                            </label>
                            <input
                                id="confirm-password"
                                type="password" 
                                value={confirmNewPassword}
                                onChange={(e) => setConfirmNewPassword(e.target.value)}
                                placeholder="Confirm new password"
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
                            {isLoading ? "Updating..." : "Update Password"}
                        </button>
                    </form>
                )}

                {/* Optional: Add a link back to the login page once successful */}
                {message && message.includes("success") && (
                    <p className="text-center mt-6 text-gray-600 text-sm">
                        Redirecting to Log in ...
                    </p>
                )}
            </div>
        </div>
    );
}

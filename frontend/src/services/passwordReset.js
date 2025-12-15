// docs: https://vitejs.dev/guide/env-and-mode.html
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

//request reset email
export async function requestPasswordReset(email) {

    const response = await fetch(`${BACKEND_URL}/password/forgot`, {
        method: "POST",
        headers: {"content-Type": "application/json"},
        body: JSON.stringify({email})
    });

    if (response.status !== 200) {
        throw new Error("Unable to fetch email");
    }

    const data = await response.json();
    return data;
}

//reset password
export async function resetPassword(resetToken, newPassword) {
    const response = await fetch(`${BACKEND_URL}/password/reset`, {
        method: "POST",
        headers: {"content-Type": "application/json"},
        body: JSON.stringify({
            resetToken : resetToken,
            password: newPassword
        })
    });

    if (response.status !== 200) {
        throw new Error("Token invalid or expired. Failed to reset");
    }

    const data = await response.json();
    return data;
}



import { createBrowserRouter, RouterProvider } from "react-router-dom";

import "./App.css";
import { HomePage } from "./pages/Home/HomePage";
import { LoginPage } from "./pages/Login/LoginPage";
import { SignupPage } from "./pages/Signup/SignupPage";
import { FeedPage } from "./pages/Feed/FeedPage";
import { ProfilePage } from './pages/Profile/ProfilePage';
import { SettingsPage } from './pages/Settings/SettingsPage';
import { FriendsPage } from './pages/Friends/FriendsPage';
import { ForgotPasswordPage } from "./pages/ForgotPassword/ForgotPasswordPage";
import { ResetPasswordPage } from "./pages/ForgotPassword/ResetPasswordPage";

// docs: https://reactrouter.com/en/main/start/overview
const router = createBrowserRouter([
  {
    path: "/",
    element: <LoginPage />,
  },
  {
    path: "/signup",
    element: <SignupPage />,
  },
  {
    path: "/posts",
    element: <FeedPage />,
  },
  {
    path: "/profile/:username",
    element: <ProfilePage />
  },
  {
    path: "/friends",
    element: <FriendsPage />
  },
  {
    path: "/settings",
    element: <SettingsPage />
  },
  {
    path: "/forgot",
    element: <ForgotPasswordPage />
  },
  {
    path: "/reset/:token",
    element: <ResetPasswordPage />
  }
]);

function App() {
  return (
    <>
      <RouterProvider router={router} />
    </>
  );
}

export default App;

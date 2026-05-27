import { createBrowserRouter } from "react-router-dom";
import { AdminPage } from "../pages/AdminPage";
import { HomePage } from "../pages/HomePage";
import { HostPage } from "../pages/HostPage";
import { JoinPage } from "../pages/JoinPage";

export const router = createBrowserRouter([
  { path: "/", element: <HomePage /> },
  { path: "/host", element: <HostPage /> },
  { path: "/join/:roomCode?", element: <JoinPage /> },
  { path: "/admin", element: <AdminPage /> },
]);


import React from "react";
import ReactDOM from "react-dom/client";

import "./styles/global.css";

import { GoogleOAuthProvider } from "@react-oauth/google";

import { Toaster } from "react-hot-toast";

import App from "./App";

import { AuthProvider } from "./context/AuthContext";
import { NotificationProvider } from "./context/NotificationContext";
import { ThemeProvider } from "./context/ThemeContext";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <ThemeProvider>
        <AuthProvider>
          <NotificationProvider>
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  borderRadius: "12px",
                  background: "#1E1E24",
                  color: "#fff",
                  border: "1px solid rgba(55, 65, 81, 0.5)",
                  fontSize: "0.875rem",
                  fontFamily: '"Inter", sans-serif',
                },
                success: { iconTheme: { primary: "#10B981", secondary: "#fff" } },
                error: { iconTheme: { primary: "#F43F5E", secondary: "#fff" } },
              }}
            />

            <App />
          </NotificationProvider>
        </AuthProvider>
      </ThemeProvider>
    </GoogleOAuthProvider>
  </React.StrictMode>,
);

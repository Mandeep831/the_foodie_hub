
import { useEffect, useState } from "react";
import { useAuth } from "@clerk/react";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api/recipes"
).replace(/\/recipes\/?$/, "");

function AuthStatus() {
  const { isLoaded, isSignedIn, getToken } = useAuth();

  const [backendMessage, setBackendMessage] =
    useState("Checking session...");

  useEffect(() => {
    if (!isLoaded) return;

    async function loadUserProfile() {
      try {
        if (!isSignedIn) {
          setBackendMessage("Guest user");
          return;
        }

        const token = await getToken();

        const response = await fetch(`${API_BASE_URL}/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load profile");
        }

        setBackendMessage("Signed in");
      } catch (error) {
        console.error("Profile loading error:", error);
        setBackendMessage("Unable to load user profile");
      }
    }

    void loadUserProfile();
  }, [isLoaded, isSignedIn, getToken]);

  if (!isLoaded) return <p>Loading authentication...</p>;

  return <p>{backendMessage}</p>;
}

export default AuthStatus;

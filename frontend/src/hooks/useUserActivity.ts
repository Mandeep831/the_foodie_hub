import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@clerk/react";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api/recipes"
).replace(/\/recipes\/?$/, "");

export function useUserActivity() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const [activityCount, setActivityCount] = useState(0);

  useEffect(() => {
    if (!isLoaded) return;

    let cancelled = false;

    async function loadActivity() {
      if (!isSignedIn) {
        setActivityCount(0);
        return;
      }

      try {
        const token = await getToken();
        if (!token) return;

        const response = await fetch(`${API_BASE_URL}/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) throw new Error("Could not load activity");

        const data = await response.json();

        if (!cancelled) {
          setActivityCount(data.user.activityCount);
        }
      } catch (error) {
        console.error("Loading activity failed:", error);
      }
    }

    void loadActivity();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, getToken]);

  const increaseActivity = useCallback(async () => {
    if (!isSignedIn) {
      setActivityCount((count) => count + 1);
      return;
    }

    try {
      const token = await getToken();

      const response = await fetch(`${API_BASE_URL}/me/activity`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Activity update failed");
      }

      const data = await response.json();
      setActivityCount(data.user.activityCount);
    } catch (error) {
      console.error("Activity update failed:", error);
      alert("Could not save activity. Please try again.");
    }
  }, [isSignedIn, getToken]);

  return { activityCount, increaseActivity };
}

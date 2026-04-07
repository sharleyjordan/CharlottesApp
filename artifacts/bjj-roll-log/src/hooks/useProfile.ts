import { useState, useEffect } from "react";
import { getProfile, UserProfile } from "@/lib/storage";

export function useProfile(): UserProfile | null {
  const [profile, setProfile] = useState<UserProfile | null>(getProfile);

  useEffect(() => {
    function handleUpdate() {
      setProfile(getProfile());
    }
    window.addEventListener("bjj_profile_updated", handleUpdate);
    return () => window.removeEventListener("bjj_profile_updated", handleUpdate);
  }, []);

  return profile;
}

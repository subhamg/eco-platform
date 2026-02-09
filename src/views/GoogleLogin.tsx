import React from "react";

import { getApi } from "../services/axios.service";

interface GoogleAuthResponse {
  url: string;
}

const GoogleLogin = () => {

  const handleClick = async () => {
    try {
      const response = await getApi<GoogleAuthResponse>("/users/google");
      if (response.data?.url) {
        window.location.href = response.data.url;
      }
    } catch {
      console.warn("Google OAuth not available");
    }
  };
  return (
    <div>
      <button onClick={handleClick}>Click</button>
    </div>
  );
};

export default GoogleLogin;

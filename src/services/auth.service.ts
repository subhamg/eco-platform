import { ACCESS_TOKEN_LOCAL_STORAGE } from "../constants/common";
import { getApi } from "./axios.service";

interface GoogleAuthResponse {
  url: string;
}

export const handleSignInWithGoogleClick = async () => {
  try {
    const response = await getApi<GoogleAuthResponse>("/auth/google");
    if (response.data?.url) {
      window.location.href = response.data.url;
    }
  } catch {
    // Google OAuth not configured on backend
    console.warn("Google OAuth not available");
  }
};

interface LoginResult {
  data: {
    access_token: string;
  };
}

export const postLogin = (result: LoginResult) => {
  localStorage.setItem(ACCESS_TOKEN_LOCAL_STORAGE, result.data.access_token);
};

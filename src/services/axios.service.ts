import axios, { AxiosError } from "axios";
import { ACCESS_TOKEN_LOCAL_STORAGE } from "../constants/common";

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface ApiError {
  success: false;
  message: string;
  status: number;
  data?: unknown;
}

export class ApiRequestError extends Error {
  status: number;
  response: ApiError;

  constructor(message: string, status: number, response: ApiError) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.response = response;
  }
}

const http = axios.create({
  baseURL: process.env.REACT_APP_BACKEND_URL,
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem(ACCESS_TOKEN_LOCAL_STORAGE);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiError>) => {
    const status = error.response?.status || 500;
    const message = error.response?.data?.message || "An unexpected error occurred";

    if (status === 401) {
      localStorage.removeItem(ACCESS_TOKEN_LOCAL_STORAGE);
      // Can't use React Router here, so fallback to window.location
      if (window.location.pathname !== "/") {
        window.location.href = "/";
      }
    }

    const apiError: ApiError = {
      success: false,
      message,
      status,
      data: error.response?.data?.data,
    };

    return Promise.reject(new ApiRequestError(message, status, apiError));
  }
);

export const getApi = <T = unknown>(url: string): Promise<ApiResponse<T>> => {
  return http.get<ApiResponse<T>>(url).then((res) => res.data);
};

export const postApi = <T = unknown, D = unknown>(url: string, data: D): Promise<ApiResponse<T>> => {
  return http.post<ApiResponse<T>>(url, data).then((res) => res.data);
};

export const putApi = <T = unknown, D = unknown>(url: string, data: D): Promise<ApiResponse<T>> => {
  return http.put<ApiResponse<T>>(url, data).then((res) => res.data);
};

export const isApiError = (error: unknown): error is ApiRequestError => {
  return error instanceof ApiRequestError;
};

export default http;

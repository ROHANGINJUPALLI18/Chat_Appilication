import axios from "axios";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || `${BACKEND_URL}/api`;

export const SOCKET_BASE_URL =
  import.meta.env.VITE_SOCKET_URL ||
  BACKEND_URL ||
  API_BASE_URL.replace(/\/api\/?$/, "");

export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

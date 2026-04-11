import { create } from "zustand";
import { axiosInstance, SOCKET_BASE_URL } from "../lib/axios.js";
import toast from "react-hot-toast";
import { io } from "socket.io-client";

export const useAuthStore = create((set, get) => ({
  authUser: null,
  isSigningUp: false,
  isLoggingIn: false,
  isUpdatingProfile: false,
  isCheckingAuth: true,
  onlineUsers: [],
  socket: null,

  isSocketEnabled: import.meta.env.VITE_ENABLE_SOCKET === "true",

  checkAuth: async () => {
    try {
      const res = await axiosInstance.get("/auth/check");
      set({ authUser: res.data, isCheckingAuth: false });
      get().connectSocket();
    } catch {
      set({ authUser: null, isCheckingAuth: false });
    }
  },

  signup: async (formData) => {
    set({ isSigningUp: true });
    try {
      const res = await axiosInstance.post("/auth/signup", formData);
      toast.success("Signup successful!");
      set({ authUser: res.data, isSigningUp: false });
      get().connectSocket();
    } catch (error) {
      toast.error(error.response?.data?.message || "Signup failed");
      set({ isSigningUp: false });
    }
  },

  login: async (formData) => {
    set({ isLoggingIn: true });
    try {
      const res = await axiosInstance.post("/auth/login", formData);
      toast.success("Login successful!");
      set({ authUser: res.data, isLoggingIn: false });
      get().connectSocket();
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
      set({ isLoggingIn: false });
    }
  },

  logout: async () => {
    try {
      await axiosInstance.post("/auth/logout");
      toast.success("Logged out successfully!");
      set({ authUser: null });
      get().disconnectSocket();
    } catch {
      toast.error("Logout failed");
    }
  },

  updateProfile: async (formData) => {
    set({ isUpdatingProfile: true });
    try {
      const res = await axiosInstance.put("/auth/profile", formData);
      toast.success("Profile updated successfully!");
      set({ authUser: res.data, isUpdatingProfile: false });
    } catch {
      toast.error("Profile update failed");
      set({ isUpdatingProfile: false });
    }
  },

  setOnlineUsers: (users) =>
    set({ onlineUsers: Array.isArray(users) ? users : [] }),

  clearOnlineUsers: () => {
    set({ onlineUsers: [] });
  },

  connectSocket: () => {
    const { authUser } = get();
    if (!authUser || !get().isSocketEnabled || get().socket?.connected) return;
    const socket = io(SOCKET_BASE_URL, {
      query: { userId: authUser._id },
      transports: ["websocket"],
      autoConnect: false,
    });
    socket.on("onlineUsers", (usersIds) => {
      set({ onlineUsers: usersIds });
    });
    set({ socket });
    socket.connect();
  },

  disconnectSocket: () => {
    if (get().socket?.connected) {
      get().socket.disconnect();
    }
    set({ socket: null, onlineUsers: [] });
  },
}));

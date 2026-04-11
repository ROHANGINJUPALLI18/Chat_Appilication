import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";

export const useChatStore = create((set, get) => ({
  messages: [],
  users: [],
  selectedUser: false,
  isUsersLoading: false,
  isMessagesLoading: false,

  sortMessages: (items) =>
    [...items].sort(
      (leftMessage, rightMessage) =>
        new Date(leftMessage.createdAt || 0) -
        new Date(rightMessage.createdAt || 0),
    ),

  getUsers: async () => {
    set({ isUsersLoading: true });
    try {
      const res = await axiosInstance.get("/messages/users");
      const data = res.data?.users ?? res.data;
      set({ users: data });
    } catch {
      toast.error("Failed to fetch users");
    } finally {
      set({ isUsersLoading: false });
    }
  },
  getMessages: async (id) => {
    try {
      set({ isMessagesLoading: true });
      const res = await axiosInstance.get(`/messages/${id}`);
      if (get().selectedUser?._id !== id) return;
      const data = res.data?.messages ?? res.data;
      set({ messages: get().sortMessages(Array.isArray(data) ? data : []) });
    } catch {
      toast.error("Failed to fetch messages");
    } finally {
      set({ isMessagesLoading: false });
    }
  },
  sendMessage: async (messageData) => {
    const { selectedUser, messages } = get();
    try {
      const res = await axiosInstance.post(
        `/messages/send/${selectedUser._id}`,
        messageData,
      );
      const newMessage = res.data?.message ?? res.data;
      set({ messages: get().sortMessages([...messages, newMessage]) });
    } catch {
      toast.error("Failed to send message");
    }
  },

  subscribeToNewMessages: () => {
    const { selectedUser } = get();
    if (!selectedUser) return;

    const { socket, authUser } = useAuthStore.getState();
    if (!socket) return;

    const selectedUserId = String(selectedUser._id);
    const authUserId = String(authUser?._id || "");

    socket.off("newMessage");

    socket.on("newMessage", (newMessage) => {
      const senderId = String(newMessage?.senderId || "");
      const receiverId = String(newMessage?.receiverId || "");

      const belongsToActiveChat =
        (senderId === selectedUserId && receiverId === authUserId) ||
        (senderId === authUserId && receiverId === selectedUserId);

      if (!belongsToActiveChat) return;

      const currentMessages = get().messages;
      const alreadyExists = currentMessages.some(
        (msg) => msg._id === newMessage._id,
      );
      if (alreadyExists) return;

      set({ messages: get().sortMessages([...currentMessages, newMessage]) });
    });
  },

  unsubscribeFromNewMessages: () => {
    const socket = useAuthStore.getState().socket;
    if (!socket) return;
    socket.off("newMessage");
  },

  // optimize later
  setSelectedUser: (user) => set({ selectedUser: user, messages: [] }),
}));

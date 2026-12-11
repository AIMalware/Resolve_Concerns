import { create } from "zustand";
import axiosInstance from "../lib/axios";
import { toast } from "react-hot-toast";

export const useGrievanceStore = create((set, get) => ({
  grievances: [],
  selectedGrievance: null,
  leaderboard: [],
  isLoading: false,

  // Submit a new grievance
  createGrievance: async (formData, navigate) => {
    set({ isLoading: true });
    try {
      // Send formData directly. Axios detects it and sets the correct headers.
      const res = await axiosInstance.post("/grievances", formData);
      set((state) => ({ grievances: [res.data, ...state.grievances] }));
      toast.success("✅ Grievance submitted successfully!!");
      navigate("/");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "❌ Failed to submit grievance."
      );
    } finally {
      set({ isLoading: false });
    }
  },

  // Fetch my grievances
  getMyGrievances: async () => {
    set({ isLoading: true });
    try {
      const res = await axiosInstance.get("/grievances/my-grievances");
      set({ grievances: res.data });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "❌ Failed to fetch grievances."
      );
    } finally {
      set({ isLoading: false });
    }
  },

  // Fetch ALL grievances (For Admin/Officer)
  getAllGrievances: async () => {
    set({ isLoading: true });
    try {
      const res = await axiosInstance.get("/grievances");
      set({ grievances: res.data });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "❌ Failed to fetch grievances."
      );
    } finally {
      set({ isLoading: false });
    }
  },

  // Get Single Grievance
  getGrievanceById: async (id) => {
    set({ isLoading: true });
    try {
      const res = await axiosInstance.get(`/grievances/${id}`);
      set({ selectedGrievance: res.data });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "❌ Failed to fetch details."
      );
    } finally {
      set({ isLoading: false });
    }
  },

  // Add Comment or Reply
  addComment: async (id, text, parentCommentId = null) => {
    try {
      const body = { text };
      if (parentCommentId) body.parentCommentId = parentCommentId;

      const res = await axiosInstance.post(`/grievances/${id}/comment`, body);
      set((state) => ({
        selectedGrievance: state.selectedGrievance
          ? {
              ...state.selectedGrievance,
              comments: res.data,
            }
          : null,
        grievances: state.grievances.map((grievance) =>
          grievance._id === id ? { ...grievance, comments: res.data } : grievance
        ),
      }));
      toast.success("🟢 Comment added.");
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || "🔴 Failed to add comment.";
      console.error("Add comment error:", error);
      toast.error(message);
    }
  },

  deleteComment: async (id, commentId, replyId = null) => {
    try {
      const url = replyId
        ? `/grievances/${id}/comment/${commentId}/${replyId}`
        : `/grievances/${id}/comment/${commentId}`;
      const res = await axiosInstance.delete(url);
      set((state) => ({
        selectedGrievance: state.selectedGrievance
          ? {
              ...state.selectedGrievance,
              comments: res.data,
            }
          : null,
        grievances: state.grievances.map((grievance) =>
          grievance._id === id ? { ...grievance, comments: res.data } : grievance
        ),
      }));
      toast.success("🟢 Comment deleted.");
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || "🔴 Failed to delete comment.";
      console.error("Delete comment error:", error);
      toast.error(message);
    }
  },

  // Update Status (Officer)
  updateStatus: async (id, status, internalNotes) => {
    try {
      const res = await axiosInstance.put(`/grievances/${id}/status`, {
        status,
        internalNotes,
      });

      // Update local state
      set((state) => ({
        selectedGrievance: {
          ...state.selectedGrievance,
          status: res.data.status,
          internalNotes: res.data.internalNotes,
        },
      }));
      toast.success("✅ Status updated.");
    } catch (error) {
      toast.error("❌ Failed to update status.");
    }
  },

  // Upvote a grievance
  upvoteGrievance: async (id) => {
    try {
      const res = await axiosInstance.put(`/grievances/${id}/upvote`);

      // Optimistic UI Update: Update the local state immediately
      set((state) => ({
        grievances: state.grievances.map((g) =>
          g._id === id ? { ...g, upvotes: res.data.upvotes, downvotes: res.data.downvotes } : g
        ),
      }));
      // Also update selectedGrievance if we are currently viewing it..
      const selected = get().selectedGrievance;
      if (selected && selected._id === id) {
        set({ selectedGrievance: { ...selected, upvotes: res.data.upvotes, downvotes: res.data.downvotes } });
      }
    } catch (error) {
      toast.error("🔴 Failed to upvote.");
    }
  },

  // Downvote a grievance
  downvoteGrievance: async (id) => {
    try {
      const res = await axiosInstance.put(`/grievances/${id}/downvote`);

      // Optimistic UI Update: Update the local state immediately
      set((state) => ({
        grievances: state.grievances.map((g) =>
          g._id === id ? { ...g, upvotes: res.data.upvotes, downvotes: res.data.downvotes } : g
        ),
      }));
      // Also update selectedGrievance if we are currently viewing it..
      const selected = get().selectedGrievance;
      if (selected && selected._id === id) {
        set({ selectedGrievance: { ...selected, upvotes: res.data.upvotes, downvotes: res.data.downvotes } });
      }
    } catch (error) {
      toast.error("🔴 Failed to downvote.");
    }
  },

  // Get Leaderboard
  getLeaderboard: async () => {
    set({ isLoading: true });
    try {
      const res = await axiosInstance.get("/grievances/leaderboard");
      set({ leaderboard: res.data });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "❌ Failed to fetch leaderboard."
      );
    } finally {
      set({ isLoading: false });
    }
  },
}));

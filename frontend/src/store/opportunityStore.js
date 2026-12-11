import { create } from "zustand";
import axiosInstance from "../lib/axios";
import { toast } from "react-hot-toast";

export const useOpportunityStore = create((set, get) => ({
  opportunities: [],
  isLoadingOpportunities: false,

  createOpportunity: async (data) => {
    set({ isLoadingOpportunities: true });
    try {
      const res = await axiosInstance.post("/opportunities", data);
      set((state) => ({
        opportunities: [res.data, ...state.opportunities],
      }));
      toast.success("✅ Opportunity posted successfully.");
      return true;
    } catch (error) {
      toast.error(
        error.response?.data?.message || "❌ Failed to post opportunity."
      );
      return false;
    } finally {
      set({ isLoadingOpportunities: false });
    }
  },

  getAllOpportunities: async () => {
    set({ isLoadingOpportunities: true });
    try {
      const res = await axiosInstance.get("/opportunities");
      set({ opportunities: res.data });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "❌ Failed to load opportunities."
      );
    } finally {
      set({ isLoadingOpportunities: false });
    }
  },

  applyToOpportunity: async (id, data) => {
    set({ isLoadingOpportunities: true });
    try {
      await axiosInstance.post(`/opportunities/${id}/apply`, data);
      set((state) => ({
        opportunities: state.opportunities.map((opportunity) =>
          opportunity._id === id
            ? {
                ...opportunity,
                hasApplied: true,
                applicationCount: (opportunity.applicationCount || 0) + 1,
              }
            : opportunity
        ),
      }));
      toast.success("✅ Application submitted successfully.");
      return true;
    } catch (error) {
      toast.error(
        error.response?.data?.message || "❌ Failed to submit application."
      );
      return false;
    } finally {
      set({ isLoadingOpportunities: false });
    }
  },
}));

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useGrievanceStore } from "../store/grievanceStore";
import { Search, Filter, Loader, AlertCircle, Clock, CheckCircle } from "lucide-react";

const OfficerDashboard = () => {
  const { grievances, getAllGrievances, isLoading } = useGrievanceStore();
  const [filterStatus, setFilterStatus] = useState("All");

  useEffect(() => {
    getAllGrievances();
  }, [getAllGrievances]);

  // Calculate Stats
  const stats = {
    total: grievances.length,
    pending: grievances.filter((g) => g.status === "Pending").length,
    resolved: grievances.filter((g) => g.status === "Resolved").length,
  };

  // Filter Logic
  const filteredGrievances = grievances.filter((g) => {
    if (filterStatus === "All") return true;
    return g.status === filterStatus;
  });

  const getStatusConfig = (status) => {
    switch (status) {
      case "Resolved":
        return {
          color: "bg-gradient-to-r from-green-500 to-emerald-600",
          textColor: "text-white",
          borderColor: "border-green-500",
          glow: "shadow-green-500/25"
        };
      case "Pending":
        return {
          color: "bg-gradient-to-r from-red-500 to-rose-600",
          textColor: "text-white",
          borderColor: "border-red-500",
          glow: "shadow-red-500/25"
        };
      case "Rejected":
        return {
          color: "bg-gradient-to-r from-red-500 to-rose-600",
          textColor: "text-white",
          borderColor: "border-red-500",
          glow: "shadow-red-500/25"
        };
      case "In Progress":
        return {
          color: "bg-gradient-to-r from-yellow-500 to-amber-600",
          textColor: "text-white",
          borderColor: "border-yellow-500",
          glow: "shadow-yellow-500/25"
        };
      default:
        return {
          color: "bg-gradient-to-r from-gray-500 to-slate-600",
          textColor: "text-white",
          borderColor: "border-gray-500",
          glow: "shadow-gray-500/25"
        };
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-4xl font-bold text-white">
          Grievance Overview
        </h1>
        <div className="text-slate-300">
          Manage and track campus issues
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white/10 backdrop-blur-lg p-6 rounded-2xl border border-white/20 shadow-xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <AlertCircle className="text-blue-400" size={20} />
            </div>
            <p className="text-slate-300 text-sm font-medium">
              Total Grievances
            </p>
          </div>
          <p className="text-3xl font-bold text-white">
            {stats.total}
          </p>
        </div>
        <div className="bg-white/10 backdrop-blur-lg p-6 rounded-2xl border border-white/20 shadow-xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-yellow-500/20 rounded-lg flex items-center justify-center">
              <Clock className="text-yellow-400" size={20} />
            </div>
            <p className="text-slate-300 text-sm font-medium">
              Pending Review
            </p>
          </div>
          <p className="text-3xl font-bold text-yellow-400">
            {stats.pending}
          </p>
        </div>
        <div className="bg-white/10 backdrop-blur-lg p-6 rounded-2xl border border-white/20 shadow-xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
              <CheckCircle className="text-green-400" size={20} />
            </div>
            <p className="text-slate-300 text-sm font-medium">Resolved</p>
          </div>
          <p className="text-3xl font-bold text-green-400">
            {stats.resolved}
          </p>
        </div>
      </div>

      {/* Filters & Table */}
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 shadow-xl overflow-hidden">
        {/* Toolbar */}
        <div className="p-6 border-b border-white/20 flex gap-4 items-center">
          <div className="relative flex-1">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search by student or title..."
              className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/20 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none text-white placeholder-slate-400 backdrop-blur-sm"
            />
          </div>
          <div className="flex items-center gap-3">
            <Filter size={18} className="text-slate-400" />
            <select
              className="bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-sm outline-none text-white backdrop-blur-sm"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xl text-slate-300">
            <thead className="bg-white/5 text-lg uppercase font-semibold text-slate-400">
              <tr>
                <th className="px-6 py-4">Title</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Priority</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {isLoading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400 mx-auto"></div>
                  </td>
                </tr>
              ) : filteredGrievances.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-6 py-8 text-center text-slate-400"
                  >
                    No grievances found.
                  </td>
                </tr>
              ) : (
                filteredGrievances.map((ticket) => {
                  const statusConfig = getStatusConfig(ticket.status);
                  return (
                    <tr
                      key={ticket._id}
                      className="hover:bg-white/5 transition-all duration-200"
                    >
                      <td className="px-6 py-4 font-semibold text-white">
                        {ticket.title}
                      </td>
                      <td className="px-6 py-4 text-slate-300">{ticket.category}</td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <div className="text-sm font-medium text-white">
                            Anonymous
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-300">
                        {new Date(ticket.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1.5 rounded-full text-lg font-bold ${statusConfig.color} ${statusConfig.textColor} ${statusConfig.glow} shadow-lg border ${statusConfig.borderColor}`}
                        >
                          {ticket.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1.5 rounded-full text-lg font-bold border ${
                            ticket.priority === "High"
                              ? "bg-red-500/20 text-red-300 border-red-500/50 shadow-red-500/25"
                              : ticket.priority === "Medium"
                              ? "bg-yellow-500/20 text-yellow-300 border-yellow-500/50 shadow-yellow-500/25"
                              : "bg-green-500/20 text-green-300 border-green-500/50 shadow-green-500/25"
                          }`}
                        >
                          {ticket.priority || "Medium"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          to={`/grievance/${ticket._id}`}
                          className="text-xl text-blue-400 hover:text-blue-300 font-medium transition-colors duration-200 hover:underline"
                        >
                          View Details
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OfficerDashboard;

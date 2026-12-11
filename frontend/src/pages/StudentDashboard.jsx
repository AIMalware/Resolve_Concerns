import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useGrievanceStore } from "../store/grievanceStore";
import {
  Plus,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader,
  AlertTriangle,
  XCircle,
  Eye,
  Calendar,
  Tag
} from "lucide-react";

const StudentDashboard = () => {
  const { grievances, getMyGrievances, isLoading } = useGrievanceStore();

  useEffect(() => {
    getMyGrievances();
  }, [getMyGrievances]);

  const getStatusConfig = (status) => {
    switch (status) {
      case "Resolved":
        return {
          color: "bg-gradient-to-r from-green-500 to-emerald-600",
          textColor: "text-white",
          icon: CheckCircle,
          label: "Resolved",
          glow: "shadow-green-500/25"
        };
      case "Pending":
        return {
          color: "bg-gradient-to-r from-yellow-500 to-amber-600",
          textColor: "text-white",
          icon: Clock,
          label: "Pending",
          glow: "shadow-yellow-500/25"
        };
      case "Rejected":
        return {
          color: "bg-gradient-to-r from-red-500 to-rose-600",
          textColor: "text-white",
          icon: XCircle,
          label: "Rejected",
          glow: "shadow-red-500/25"
        };
      case "In Progress":
        return {
          color: "bg-gradient-to-r from-blue-500 to-indigo-600",
          textColor: "text-white",
          icon: AlertTriangle,
          label: "In Progress",
          glow: "shadow-blue-500/25"
        };
      default:
        return {
          color: "bg-gradient-to-r from-gray-500 to-slate-600",
          textColor: "text-white",
          icon: AlertCircle,
          label: status,
          glow: "shadow-gray-500/25"
        };
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">
            My Grievances
          </h1>
          <p className="text-slate-300 text-lg">
            Track and manage your reported issues
          </p>
        </div>
        <Link
          to="/submit-grievance"
          className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-6 py-3 rounded-xl flex items-center gap-3 font-semibold transition-all duration-300 shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/40 hover:scale-105"
        >
          <Plus size={20} />
          Report New Issue
        </Link>
      </div>

      {/* Content Section */}
      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400"></div>
        </div>
      ) : grievances.length === 0 ? (
        <div className="text-center py-16 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10">
          <div className="mx-auto w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="text-slate-400" size={32} />
          </div>
          <h3 className="text-2xl font-semibold text-white mb-2">
            No grievances found
          </h3>
          <p className="text-slate-300">
            You haven't reported any issues yet. Start by submitting your first grievance.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {grievances.map((ticket) => {
            const statusConfig = getStatusConfig(ticket.status);
            const StatusIcon = statusConfig.icon;

            return (
              <div
                key={ticket._id}
                className="group bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] overflow-hidden"
              >
                {/* Status Banner */}
                <div className={`px-6 py-4 ${statusConfig.color} ${statusConfig.glow} shadow-lg`}>
                  <div className="flex items-center gap-3">
                    <StatusIcon size={20} className="text-white" />
                    <span className="font-semibold text-white text-sm uppercase tracking-wide">
                      {statusConfig.label}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-2 text-slate-400 text-sm">
                      <Calendar size={16} />
                      <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400 text-sm">
                      <Tag size={16} />
                      <span>{ticket.category}</span>
                    </div>
                  </div>

                  <h3 className="font-bold text-white text-lg mb-3 line-clamp-2 leading-tight">
                    {ticket.title}
                  </h3>

                  <p className="text-slate-300 text-sm mb-4 line-clamp-2">
                    {ticket.aiSummary || "No summary available"}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-white/10">
                    <span className="text-xs text-slate-400 flex items-center gap-2">
                      {ticket.isAnonymous ? (
                        <>
                          <Eye size={14} />
                          Anonymous
                        </>
                      ) : (
                        "Public"
                      )}
                    </span>
                    <Link
                      to={`/grievance/${ticket._id}`}
                      className="text-blue-400 hover:text-blue-300 font-medium text-sm transition-colors duration-200 flex items-center gap-2 hover:gap-3"
                    >
                      View Details
                      <span className="text-lg">→</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;

import { useEffect } from "react";
import { useGrievanceStore } from "../store/grievanceStore";
import { Trophy, TrendingUp, TrendingDown, FileText, Crown } from "lucide-react";

const Leaderboard = () => {
  const { leaderboard, getLeaderboard, isLoading } = useGrievanceStore();

  useEffect(() => {
    getLeaderboard();
  }, [getLeaderboard]);

  const getRankColor = (rank) => {
    switch (rank) {
      case 1: return "text-yellow-400";
      case 2: return "text-gray-400";
      case 3: return "text-amber-600";
      default: return "text-gray-600";
    }
  };

  const getRankBg = (rank) => {
    switch (rank) {
      case 1: return "bg-gradient-to-r from-yellow-400 to-yellow-500";
      case 2: return "bg-gradient-to-r from-gray-400 to-gray-500";
      case 3: return "bg-gradient-to-r from-amber-600 to-amber-700";
      default: return "bg-gray-200";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400"></div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Trophy className="h-8 w-8 text-yellow-400" />
            <h1 className="text-4xl font-bold text-white">Leaderboard</h1>
          </div>
          <p className="text-gray-300 text-lg">Top contributors in resolving community issues</p>
        </div>

        {/* Leaderboard Container */}
        <div className="bg-white/8 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/15 p-8 md:p-10">
          <div className="space-y-3">
            {leaderboard.map((user, index) => (
              <div
                key={user.rank}
                className={`flex items-center justify-between p-5 md:p-6 rounded-2xl transition-all duration-300
                  ${user.rank === 1
                    ? "bg-slate-900/90 border border-yellow-500/50 ring-1 ring-yellow-400/30 hover:scale-[1.02] hover:bg-slate-900"
                    : user.rank === 2
                    ? "bg-white/5 border border-gray-400/30 hover:bg-white/10 hover:scale-[1.01]"
                    : user.rank === 3
                    ? "bg-white/5 border border-amber-600/30 hover:bg-white/10 hover:scale-[1.01]"
                    : "bg-white/5 border border-white/10 hover:bg-white/10 hover:scale-[1.01]"}
                  ${user.rank <= 3 ? "relative" : ""}
                `}
                style={user.rank === 1 ? { boxShadow: "0 0 20px rgba(251,191,36,0.15)" } : {}}
              >
                {/* Rank Badge */}
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center font-bold text-white text-lg md:text-xl ${getRankBg(user.rank)} shadow-lg`}>
                    {user.rank}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {/* Name and Badge */}
                    <div className="flex items-center gap-2.5 flex-wrap">
                      {/* Crown for top 3 */}
                    {user.rank === 1 && (
                      <Crown className="w-7 h-7 md:w-8 md:h-8 text-yellow-400 animate-pulse drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]" strokeWidth={2.5} />
                    )}
                    {user.rank === 2 && (
                      <Crown className="w-6 h-6 md:w-7 md:h-7 text-gray-300 drop-shadow-[0_0_6px_rgba(209,213,219,0.6)]" strokeWidth={2.5} />
                    )}
                    {user.rank === 3 && (
                      <Crown className="w-5 h-5 md:w-6 md:h-6 text-amber-600 drop-shadow-[0_0_6px_rgba(180,83,9,0.6)]" strokeWidth={2.5} />
                    )}
                      <span
                        className={
                          user.rank === 1
                            ? "font-bold text-lg md:text-xl"
                            : "font-semibold text-base md:text-lg text-gray-200"
                        }
                        style={user.rank === 1 ? { 
                          background: "linear-gradient(90deg, #fbbf24, #f59e0b)",
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent",
                          textShadow: "0 0 8px rgba(251,191,36,0.5)"
                        } : {}}
                      >
                        {user.username || user.name}
                      </span>
                      {user.rank === 1 && (
                        <span className="px-3 py-1 rounded-full bg-gradient-to-r from-yellow-400 to-amber-400 text-white text-xs font-bold shadow-md border border-yellow-300 whitespace-nowrap">
                          🏆 Top Contributor
                        </span>
                      )}
                    </div>
                    {/* Stats */}
                    <div className="flex items-center gap-5 md:gap-6 text-sm md:text-base flex-wrap text-gray-300">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 md:w-5 md:h-5" />
                        <span className="font-medium">{user.grievanceCount || 0} reports</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 md:w-5 md:h-5 text-green-400" />
                        <span className="font-medium text-green-300">{user.totalUpvotes || 0}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <TrendingDown className="w-4 h-4 md:w-5 md:h-5 text-red-400" />
                        <span className="font-medium text-red-300">{user.totalDownvotes || 0}</span>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Score */}
                <div className="text-right min-w-max">
                  <div className={`text-3xl md:text-4xl font-black ${user.rank === 1 ? "text-yellow-500" : user.rank === 2 ? "text-gray-300" : user.rank === 3 ? "text-amber-500" : "text-blue-400"}`}>
                    {user.score || 0}
                  </div>
                  <div className="text-xs md:text-sm font-semibold text-gray-400 mt-1">Points</div>
                </div>
              </div>
            ))}
          </div>

          {/* Info Box */}
          <div className="mt-10 p-6 md:p-8 bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-blue-500/10 rounded-2xl border border-blue-400/30 backdrop-blur-sm">
            <h4 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-400" />
              How Scores are Calculated
            </h4>
            <p className="text-gray-200 text-sm md:text-base leading-relaxed">
              <strong className="text-white">Score = Upvotes Received - Downvotes Received</strong><br />
              <span className="text-gray-300">Higher scores indicate greater community engagement and valuable contributions to resolving grievances.</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
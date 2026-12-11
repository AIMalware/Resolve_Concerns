import { useEffect, useState } from "react";
import { useGrievanceStore } from "../store/grievanceStore";
import { useAuthStore } from "../store/authStore";
import { MessageSquare, Filter, Eye, ArrowBigUp, ArrowBigDown } from "lucide-react";
import { Link } from "react-router-dom";

const PublicFeed = () => {
  const {
    grievances,
    getAllGrievances,
    upvoteGrievance,
    downvoteGrievance,
    addComment,
    deleteComment,
    isLoading,
  } = useGrievanceStore();
  const { authUser } = useAuthStore();
  const [sortBy, setSortBy] = useState("latest"); // 'latest' or 'votes'
  const [openComments, setOpenComments] = useState({});
  const [commentTextByTicket, setCommentTextByTicket] = useState({});
  const [activeReplyId, setActiveReplyId] = useState(null);
  const [replyTextByComment, setReplyTextByComment] = useState({});

  useEffect(() => {
    getAllGrievances(); // Fetch all
  }, [getAllGrievances]);

  const toggleComments = (ticketId) => {
    setOpenComments((prev) => ({
      ...prev,
      [ticketId]: !prev[ticketId],
    }));
  };

  const handleFeedCommentSubmit = (e, ticketId) => {
    e.preventDefault();
    const text = (commentTextByTicket[ticketId] || "").trim();
    if (!text) return;
    addComment(ticketId, text);
    setCommentTextByTicket((prev) => ({ ...prev, [ticketId]: "" }));
  };

  const handleFeedReplySubmit = (e, ticketId, commentId) => {
    e.preventDefault();
    const text = (replyTextByComment[commentId] || "").trim();
    if (!text) return;
    addComment(ticketId, text, commentId);
    setReplyTextByComment((prev) => ({ ...prev, [commentId]: "" }));
    setActiveReplyId(null);
  };

  const publicGrievances = grievances.filter(g => g.status !== "Resolved");

  // Sort Logic
  const sortedGrievances = [...publicGrievances].sort((a, b) => {
    if (sortBy === "votes") {
      return (b.upvotes?.length || 0) - (a.upvotes?.length || 0);
    }
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Community Feed
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            See what others are reporting
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Filter size={16} className="text-gray-500" />
          <select
            className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm outline-none dark:text-white"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="latest">Latest</option>
            <option value="votes">Most Upvoted</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {sortedGrievances.map((ticket) => {
          const isUpvoted = ticket.upvotes?.includes(authUser._id);
          const isDownvoted = ticket.downvotes?.includes(authUser._id);

          return (
            <div
              key={ticket._id}
              className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm hover:shadow-md transition"
            >
              <div className="flex gap-4">

                {/* Content Column */}
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
                      {ticket.title}
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-medium 
                      ${
                        ticket.status === "Resolved"
                          ? "bg-green-100 text-green-800"
                          : ticket.status === "Pending"
                          ? "bg-red-100 text-red-800"
                          : ticket.status === "In Progress"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {ticket.status}
                    </span>
                  </div>

                  <p className="text-gray-500 dark:text-gray-400 text-sm mb-3">
                    Posted by{" "}
                    <span className="font-medium text-gray-900 dark:text-gray-200">
                      Anonymous
                    </span>{" "}
                    • {ticket.category}
                  </p>

                  <div className="flex items-center gap-3 mt-4">
                    {/* Upvote Pill */}
                    <div className="flex items-center gap-0.5 bg-gray-100 dark:bg-gray-700 rounded-full px-2 py-0.5">
                      <button
                        onClick={() => upvoteGrievance(ticket._id)}
                        title={isUpvoted ? "Remove Upvote" : "Upvote"}
                        className={`p-0.5 rounded-full transition ${
                          isUpvoted
                            ? "text-blue-500 cursor-default"
                            : "text-gray-500 hover:text-blue-500"
                        }`}
                      >
                        <ArrowBigUp size={18} fill={isUpvoted ? "currentColor" : "none"} strokeWidth={1.5} />
                      </button>
                      <span className={`text-sm font-semibold min-w-[24px] text-center ${
                        isUpvoted ? "text-blue-500" : "text-gray-600 dark:text-gray-300"
                      }`}>
                        {ticket.upvotes?.length || 0}
                      </span>
                    </div>

                    {/* Downvote Pill */}
                    <div className="flex items-center gap-0.5 bg-gray-100 dark:bg-gray-700 rounded-full px-2 py-0.5">
                      <button
                        onClick={() => downvoteGrievance(ticket._id)}
                        title={isDownvoted ? "Remove Downvote" : "Downvote"}
                        className={`p-0.5 rounded-full transition ${
                          isDownvoted
                            ? "text-red-500 cursor-default"
                            : "text-gray-500 hover:text-red-500"
                        }`}
                      >
                        <ArrowBigDown size={18} fill={isDownvoted ? "currentColor" : "none"} strokeWidth={1.5} />
                      </button>
                      <span className={`text-sm font-semibold min-w-[24px] text-center ${
                        isDownvoted ? "text-red-500" : "text-gray-600 dark:text-gray-300"
                      }`}>
                        {ticket.downvotes?.length || 0}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleComments(ticket._id)}
                      className="flex items-center gap-1 text-sm text-blue-600 dark:text-blue-300 hover:underline"
                    >
                      <MessageSquare size={16} />
                      {ticket.comments?.length || 0} {openComments[ticket._id] ? "Hide comments" : "Comments"}
                    </button>
                    <Link
                      to={`/grievance/${ticket._id}`}
                      title="View details"
                      className="flex items-center gap-1.5 text-gray-400 hover:text-blue-500 transition text-sm"
                    >
                      <Eye size={16} />
                      View
                    </Link>
                  </div>
                </div>
              </div>
              {openComments[ticket._id] && (
                <div className="mt-6 border-t border-gray-200 dark:border-gray-700 pt-6 space-y-4">
                  {ticket.comments?.length === 0 ? (
                    <p className="text-gray-500 dark:text-gray-400">
                      No comments yet. Be the first to comment.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {ticket.comments.map((comment) => (
                        <div key={comment._id} className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-4">
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <p className="font-semibold text-sm text-gray-900 dark:text-white">
                                {comment.user?.username || "Anonymous"}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {comment.user?.role?.charAt(0).toUpperCase() + comment.user?.role?.slice(1) || "User"}
                              </p>
                            </div>
                            <span className="text-[11px] text-gray-500 dark:text-gray-400">
                              {new Date(comment.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-sm text-gray-700 dark:text-gray-200">
                            {comment.text}
                          </p>
                          <div className="mt-3 flex items-center gap-4">
                            <button
                              type="button"
                              onClick={() => setActiveReplyId((prev) => (prev === comment._id ? null : comment._id))}
                              className="text-xs font-semibold text-blue-600 dark:text-blue-300 hover:underline"
                            >
                              Reply
                            </button>
                            {(comment.user?._id === authUser._id || ["admin", "officer"].includes(authUser.role)) && (
                              <button
                                type="button"
                                onClick={() => deleteComment(ticket._id, comment._id)}
                                className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                          {activeReplyId === comment._id && (
                            <form
                              onSubmit={(e) => handleFeedReplySubmit(e, ticket._id, comment._id)}
                              className="mt-3 flex gap-2"
                            >
                              <input
                                type="text"
                                className="flex-1 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Write a reply..."
                                value={replyTextByComment[comment._id] || ""}
                                onChange={(e) =>
                                  setReplyTextByComment((prev) => ({
                                    ...prev,
                                    [comment._id]: e.target.value,
                                  }))
                                }
                              />
                              <button
                                type="submit"
                                className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 transition"
                              >
                                Send
                              </button>
                            </form>
                          )}
                          {comment.replies?.length > 0 && (
                            <div className="mt-4 space-y-3 border-l-2 border-gray-200 dark:border-gray-700 pl-4">
                              {comment.replies.map((reply) => (
                                <div key={reply._id} className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-3">
                                  <div className="flex items-center justify-between gap-3 mb-2">
                                    <div>
                                      <p className="text-xs font-semibold text-gray-900 dark:text-white">
                                        {reply.user?.username || "Anonymous"}
                                      </p>
                                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                                        {new Date(reply.createdAt).toLocaleString()}
                                      </p>
                                    </div>
                                    {(reply.user?._id === authUser._id || ["admin", "officer"].includes(authUser.role)) && (
                                      <button
                                        type="button"
                                        onClick={() => deleteComment(ticket._id, comment._id, reply._id)}
                                        className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline"
                                      >
                                        Delete
                                      </button>
                                    )}
                                  </div>
                                  <p className="text-sm text-gray-700 dark:text-gray-200">
                                    {reply.text}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <form
                    onSubmit={(e) => handleFeedCommentSubmit(e, ticket._id)}
                    className="flex flex-col gap-3"
                  >
                    <input
                      type="text"
                      className="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-4 py-3 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Add a comment to this report..."
                      value={commentTextByTicket[ticket._id] || ""}
                      onChange={(e) =>
                        setCommentTextByTicket((prev) => ({
                          ...prev,
                          [ticket._id]: e.target.value,
                        }))
                      }
                    />
                    <button
                      type="submit"
                      className="self-end rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 transition"
                    >
                      Comment
                    </button>
                  </form>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PublicFeed;

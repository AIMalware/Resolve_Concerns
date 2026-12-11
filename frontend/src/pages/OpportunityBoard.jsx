import { useEffect, useState } from "react";
import { useOpportunityStore } from "../store/opportunityStore";
import { useAuthStore } from "../store/authStore";
import { Loader, CheckCircle, Plus } from "lucide-react";

const OpportunityBoard = () => {
  const { opportunities, getAllOpportunities, applyToOpportunity, createOpportunity, isLoadingOpportunities } = useOpportunityStore();
  const { authUser } = useAuthStore();
  const [activeOpportunity, setActiveOpportunity] = useState(null);
  const [formData, setFormData] = useState({});
  const [showPostForm, setShowPostForm] = useState(false);
  const [postFormData, setPostFormData] = useState({
    title: "",
    description: "",
    lastDateToRegister: "",
    eventConductingDate: "",
    teamSize: "",
    link: "",
  });

  const addMember = (id, teamSize) => {
    setFormData((prev) => {
      const current = prev[id] || { teamLeader: "", members: [] };
      const members = current.members || [];
      const required = Math.max(teamSize - 1, 0);
      if (members.length >= required) return prev;

      return {
        ...prev,
        [id]: {
          ...current,
          members: [...members, { name: "", usn: "" }],
        },
      };
    });
  };

  useEffect(() => {
    getAllOpportunities();
  }, [getAllOpportunities]);

  const handleFormChange = (id, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }));
  };

  const handleMemberChange = (id, index, field, value, teamSize) => {
    setFormData((prev) => {
      const current = prev[id] || { teamLeader: "", members: [] };
      const updatedMembers = [...(current.members || [])];
      while (updatedMembers.length < Math.max(teamSize - 1, 0)) {
        updatedMembers.push({ name: "", usn: "" });
      }
      updatedMembers[index] = {
        ...updatedMembers[index],
        [field]: value,
      };

      return {
        ...prev,
        [id]: {
          ...current,
          members: updatedMembers,
        },
      };
    });
  };

  const handlePostFormChange = (field, value) => {
    setPostFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleCreateOpportunity = async () => {
    const success = await createOpportunity({
      ...postFormData,
      teamSize: Number(postFormData.teamSize),
    });
    if (success) {
      setPostFormData({
        title: "",
        description: "",
        lastDateToRegister: "",
        eventConductingDate: "",
        teamSize: "",
        link: "",
      });
      setShowPostForm(false);
    }
  };

  const handleApply = async (opportunity) => {
    const values = formData[opportunity._id] || { teamLeader: "", members: [] };
    const members = (values.members || []).map((member) => ({
      name: member.name?.trim() || "",
      usn: member.usn?.trim() || "",

    }));

    const success = await applyToOpportunity(opportunity._id, {
      teamLeader: values.teamLeader || "",
      teamSize: opportunity.teamSize,
      members,
    });

    if (success) {
      setActiveOpportunity(null);
      setFormData((prev) => ({ ...prev, [opportunity._id]: {} }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Opportunity Board
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            Browse campus opportunities and apply with your team details.
          </p>
        </div>
        {authUser?.role === "admin" && (
          <button
            onClick={() => setShowPostForm(!showPostForm)}
            className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition"
          >
            <Plus size={16} />
            Post Opportunity
          </button>
        )}
      </div>

      {authUser?.role === "admin" && showPostForm && (
        <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Post New Opportunity
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm text-gray-700 dark:text-gray-300 md:col-span-2">
              <span>Event Title *</span>
              <input
                value={postFormData.title}
                onChange={(e) => handlePostFormChange("title", e.target.value)}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3 text-sm text-gray-900 dark:text-white outline-none"
                placeholder="Enter event title"
              />
            </label>
            <label className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
              <span>Last Date to Register *</span>
              <input
                type="date"
                value={postFormData.lastDateToRegister}
                onChange={(e) => handlePostFormChange("lastDateToRegister", e.target.value)}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3 text-sm text-gray-900 dark:text-white outline-none"
              />
            </label>
            <label className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
              <span>Event Conducting Date *</span>
              <input
                type="date"
                value={postFormData.eventConductingDate}
                onChange={(e) => handlePostFormChange("eventConductingDate", e.target.value)}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3 text-sm text-gray-900 dark:text-white outline-none"
              />
            </label>
            <label className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
              <span>Team Size *</span>
              <input
                type="number"
                min="1"
                value={postFormData.teamSize}
                onChange={(e) => handlePostFormChange("teamSize", e.target.value)}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3 text-sm text-gray-900 dark:text-white outline-none"
                placeholder="Enter required team size"
              />
            </label>
            <label className="space-y-2 text-sm text-gray-700 dark:text-gray-300 md:col-span-2">
              <span>Event Link *</span>
              <input
                value={postFormData.link}
                onChange={(e) => handlePostFormChange("link", e.target.value)}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3 text-sm text-gray-900 dark:text-white outline-none"
                placeholder="https://"
              />
            </label>
            <label className="space-y-2 text-sm text-gray-700 dark:text-gray-300 md:col-span-2">
              <span>Description (optional)</span>
              <textarea
                value={postFormData.description}
                onChange={(e) => handlePostFormChange("description", e.target.value)}
                rows={3}
                className="w-full rounded-2xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3 text-sm text-gray-900 dark:text-white outline-none"
                placeholder="Add a short summary or eligibility notes"
              />
            </label>
          </div>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              * Required fields
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowPostForm(false)}
                className="inline-flex items-center justify-center rounded-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-5 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateOpportunity}
                disabled={isLoadingOpportunities}
                className="inline-flex items-center justify-center rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition disabled:opacity-60"
              >
                Post Opportunity
              </button>
            </div>
          </div>
        </div>
      )}

      {isLoadingOpportunities ? (
        <div className="flex justify-center py-12">
          <Loader className="animate-spin text-blue-600" size={32} />
        </div>
      ) : opportunities.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 transition-colors">
          <div className="mx-auto w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-3">
            <CheckCircle className="text-gray-400" size={24} />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            No opportunities available
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            Check back later for new opportunities.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {opportunities.map((opportunity) => {
            const currentForm = formData[opportunity._id] || {};
            const deadline = new Date(opportunity.lastDateToRegister).toLocaleDateString();
            const requiredMembers = Math.max(Number(opportunity.teamSize) - 1, 0);

            return (
              <div
                key={opportunity._id}
                className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {opportunity.title}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      Registration Deadline: <span className="font-medium">{deadline}</span>
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      Event Date: <span className="font-medium">{new Date(opportunity.eventConductingDate).toLocaleDateString()}</span>
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      Team Size: <span className="font-medium">{opportunity.teamSize} members</span>
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      Applications: <span className="font-semibold text-gray-700 dark:text-gray-200">{opportunity.applicationCount || 0}</span>
                    </p>
                    {opportunity.description && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                        {opportunity.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={opportunity.link}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-600 hover:text-blue-500 text-sm font-medium"
                    >
                      View Opportunity
                    </a>
                    {authUser?.role === "student" && (
                      opportunity.hasApplied ? (
                        <span className="rounded-full bg-green-100 text-green-800 px-3 py-1 text-xs font-semibold">
                          Already Applied
                        </span>
                      ) : (
                        <button
                          onClick={() =>
                            setActiveOpportunity(
                              activeOpportunity === opportunity._id
                                ? null
                                : opportunity._id
                            )
                          }
                          className="rounded-full bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 transition"
                        >
                          {activeOpportunity === opportunity._id
                            ? "Close form"
                            : "Apply Now"}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {activeOpportunity === opportunity._id && authUser?.role === "student" && !opportunity.hasApplied && (
                  <div className="mt-5 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5">
                    <div className="grid gap-4 md:grid-cols-2">
                      <label className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                        <span>Team Leader</span>
                        <input
                          value={currentForm.teamLeader || ""}
                          onChange={(e) =>
                            handleFormChange(
                              opportunity._id,
                              "teamLeader",
                              e.target.value
                            )
                          }
                          className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3 text-sm text-gray-900 dark:text-white outline-none"
                          placeholder="Team leader name"
                        />
                      </label>
                      <label className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                        <span>Team Size (Required: {opportunity.teamSize})</span>
                        <input
                          type="number"
                          min="1"
                          value={opportunity.teamSize}
                          readOnly
                          className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-700 px-4 py-3 text-sm text-gray-900 dark:text-white outline-none cursor-not-allowed"
                        />
                      </label>
                    </div>

                    <div className="space-y-4 mt-4">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm text-gray-700 dark:text-gray-300">
                        <div>
                          Enter each team member's details below.
                          {requiredMembers > 0 && (
                            <span> Required members: {requiredMembers}</span>
                          )}
                        </div>
                        {requiredMembers > 0 && (
                          <button
                            type="button"
                            onClick={() => addMember(opportunity._id, Number(opportunity.teamSize))}
                            disabled={
                              (currentForm.members || []).length >= requiredMembers
                            }
                            className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Plus size={16} />
                            Add Member
                          </button>
                        )}
                      </div>
                      {((currentForm.members && currentForm.members.length > 0) ? currentForm.members : []).map((member, index) => (
                        <div
                          key={index}
                          className="grid gap-4 md:grid-cols-2 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-4"
                        >
                          <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                            <span>Member {index + 1} Name</span>
                            <input
                              value={member.name || ""}
                              onChange={(e) =>
                                handleMemberChange(
                                  opportunity._id,
                                  index,
                                  "name",
                                  e.target.value,
                                  opportunity.teamSize
                                )
                              }
                              className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3 text-sm text-gray-900 dark:text-white outline-none"
                              placeholder="Name"
                            />
                          </div>
                          <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                            <span>USN</span>
                            <input
                              value={member.usn || ""}
                              onChange={(e) =>
                                handleMemberChange(
                                  opportunity._id,
                                  index,
                                  "usn",
                                  e.target.value,
                                  opportunity.teamSize
                                )
                              }
                              className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3 text-sm text-gray-900 dark:text-white outline-none"
                              placeholder="USN"
                            />
                          </div>
                        </div>
                      ))}
                      {(!currentForm.members || currentForm.members.length === 0) && opportunity.teamSize > 1 && (
                        <div className="rounded-2xl border border-dashed border-gray-400/40 bg-gray-50 dark:bg-gray-900 p-4 text-sm text-gray-500 dark:text-gray-400">
                          Click the + button to add team members one by one.
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Add each member with name and USN, then submit the full team.
                      </p>
                      <button
                        onClick={() => handleApply(opportunity)}
                        className="inline-flex items-center justify-center rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition"
                      >
                        Submit Application
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OpportunityBoard;

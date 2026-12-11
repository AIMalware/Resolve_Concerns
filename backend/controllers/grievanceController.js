import Grievance from "../models/Grievance.js";
import { analyzeGrievance, analyzeImage } from "../utils/aiService.js";
import fs from "fs";
import { sendEmail } from "../utils/emailService.js";
import User from "../models/User.js";

// Helper function to calculate priority based on upvotes
const calculatePriority = (upvotesCount) => {
  if (upvotesCount > 6) return "High";
  if (upvotesCount >= 4 && upvotesCount <= 6) return "Medium";
  return "Low";
};

// Helper to add calculated priority to grievance response
const addCalculatedPriority = (grievances) => {
  return grievances.map((grievance) => ({
    ...grievance.toObject ? grievance.toObject() : grievance,
    priority: calculatePriority(grievance.upvotes.length),
  }));
};

// @desc    Create a new grievance
// @route   POST /grievances
// @access  Private (Student)
export const createGrievance = async (req, res) => {
  try {
    // Note: When using FormData (files), req.body fields are strings.
    const { title, description, category, isAnonymous } = req.body;

    let evidenceData = {};

    let aiImageDescription = null;

    // If a file is included, store its local path
    if (req.file) {
      evidenceData = {
        public_id: req.file.filename, // filename on disk
        url: `/uploads/${req.file.filename}`, // publicly accessible URL via static serve
      };

      try {
        // AI Image Analysis
        aiImageDescription = await analyzeImage(req.file.path, req.file.mimetype);
      } catch (err) {
        console.log("Image analysis failed", err);
      }
    }

    // --- AI ANALYSIS START ---
    // Strip HTML tags from description for the AI (Quill sends HTML)
    const plainTextDescription = description.replace(/<[^>]+>/g, "");

    let aiResult = { priority: "Medium", summary: "" };

    try {
      // Call our new service
      aiResult = await analyzeGrievance(title, plainTextDescription);
    } catch (err) {
      console.log("AI Service skipped due to error");
    }
    // --- AI ANALYSIS END ---

    const grievance = await Grievance.create({
      student: req.user._id,
      title,
      description,
      category,
      isAnonymous: isAnonymous === "true" || isAnonymous === true, // Handle string 'true' from FormData
      evidence: evidenceData,
      priority: aiResult.priority,
      aiSummary: aiResult.summary,
      aiImageDescription: aiImageDescription,
    });

    // Get student details to send email
    const studentUser = await User.findById(req.user._id);

    // Send Email (Fire and Forget - don't await so it doesn't slow down the response)
    const emailHtml = `
      <h2>Grievance Received</h2>
      <p>Hi ${studentUser.name},</p>
      <p>We have received your grievance titled: <strong>"${title}"</strong>.</p>
      <p><strong>Priority:</strong> ${aiResult.priority}</p>
      <p>An officer will review it shortly.</p>
      <p>Track status here: <a href="${process.env.CLIENT_URL}">Student Dashboard</a></p>
    `;

    sendEmail(
      studentUser.email,
      "✅ Grievance Submitted Successfully.",
      emailHtml
    );

    res.status(201).json(grievance);
  } catch (error) {
    console.error("Error creating grievance:", error);
    res.status(500).json({ message: "🔴 Server Error." });
  }
};

// @desc    Get logged-in user's grievances
// @route   GET /grievances/my-grievances
// @access  Private (Student)
export const getMyGrievances = async (req, res) => {
  try {
    const grievances = await Grievance.find({ student: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(grievances);
  } catch (error) {
    res.status(500).json({ message: "🔴 Server Error." });
  }
};

// @desc    Get ALL grievances (Public Feed + Officer Dashboard)
// @route   GET /grievances
// @access  Private
export const getAllGrievances = async (req, res) => {
  try {
    let query = Grievance.find({})
      .populate("student", "name username email department")
      .populate("comments.user comments.replies.user", "name username role")
      .sort({ createdAt: -1 });

    // SECURITY: If the user is a Student, hide internal notes
    if (req.user.role === "student") {
      query = query.select("-internalNotes");
    }

    const grievances = await query;
    const grievancesWithPriority = addCalculatedPriority(grievances);
    res.json(grievancesWithPriority);
  } catch (error) {
    res.status(500).json({ message: "🔴 Server Error." });
  }
};

// @desc    Get Single Grievance Details
// @route   GET /grievances/:id
// @access  Private
export const getSingleGrievance = async (req, res) => {
  try {
  let query = Grievance.findById(req.params.id)
      .populate("student", "name username email")
      .populate("comments.user comments.replies.user", "name username role");

    // Security: If student, DO NOT return Internal Notes
    if (req.user.role === "student") {
      query = query.select("-internalNotes");
    }

    const grievance = await query;

    if (!grievance)
      return res.status(404).json({ message: "🔴 Grievance not found." });

    // Add calculated priority based on upvotes
    const grievanceWithPriority = {
      ...grievance.toObject(),
      priority: calculatePriority(grievance.upvotes.length),
    };

    res.json(grievanceWithPriority);
  } catch (error) {
    res.status(500).json({ message: "🔴 Server Error." });
  }
};

// @desc    Add a comment (Discussion Thread)
// @route   POST /grievances/:id/comment
// @access  Private
export const addComment = async (req, res) => {
  try {
    const { text, parentCommentId } = req.body;
    const grievance = await Grievance.findById(req.params.id);

    if (!grievance)
      return res.status(404).json({ message: "🔴 Grievance not found." });

    if (parentCommentId) {
      const parentComment = grievance.comments.id(parentCommentId);
      if (!parentComment)
        return res.status(404).json({ message: "🔴 Parent comment not found." });

      parentComment.replies.push({
        user: req.user._id,
        text,
      });
    } else {
      grievance.comments.push({
        user: req.user._id,
        text,
      });
    }

    await grievance.save();

    const updatedGrievance = await Grievance.findById(req.params.id).populate(
      "comments.user comments.replies.user",
      "name role"
    );

    res.json(updatedGrievance.comments);
  } catch (error) {
    res.status(500).json({ message: "🔴 Server Error." });
  }
};

// @desc    Delete a comment or reply
// @route   DELETE /grievances/:id/comment
// @access  Private
export const deleteComment = async (req, res) => {
  try {
    const commentId = req.params.commentId || req.body.commentId;
    const replyId = req.params.replyId || req.body.replyId;
    const grievance = await Grievance.findById(req.params.id);

    if (!grievance)
      return res.status(404).json({ message: "🔴 Grievance not found." });

    if (!commentId)
      return res.status(400).json({ message: "🔴 commentId is required." });

    const comment = grievance.comments.id(commentId);
    if (!comment)
      return res.status(404).json({ message: "🔴 Comment not found." });

    const isOwner = comment.user.toString() === req.user._id.toString();
    const isAdmin = ["admin", "officer"].includes(req.user.role);

    if (replyId) {
      const reply = comment.replies.id(replyId);
      if (!reply)
        return res.status(404).json({ message: "🔴 Reply not found." });

      const isReplyOwner = reply.user.toString() === req.user._id.toString();
      if (!isReplyOwner && !isAdmin)
        return res.status(403).json({ message: "🔴 Not authorized to delete this reply." });

      comment.replies = comment.replies.filter(
        (reply) => reply._id.toString() !== replyId
      );
    } else {
      if (!isOwner && !isAdmin)
        return res.status(403).json({ message: "🔴 Not authorized to delete this comment." });

      grievance.comments = grievance.comments.filter(
        (item) => item._id.toString() !== commentId
      );
    }

    await grievance.save();

    const updatedGrievance = await Grievance.findById(req.params.id).populate(
      "comments.user comments.replies.user",
      "name role"
    );

    res.json(updatedGrievance.comments);
  } catch (error) {
    console.error("Delete comment error:", error);
    res.status(500).json({ message: "🔴 Server Error." });
  }
};

// @desc    Update Status & Internal Notes
// @route   PUT /grievances/:id/status
// @access  Private (Officer/Admin only)
export const updateStatus = async (req, res) => {
  try {
    const { status, internalNotes } = req.body;
    const grievance = await Grievance.findById(req.params.id);

    if (!grievance)
      return res.status(404).json({ message: "🔴 Grievance not found." });

    if (status) grievance.status = status;
    if (internalNotes) grievance.internalNotes = internalNotes;

    await grievance.save();

    // Fetch the student to get their email
    const student = await User.findById(grievance.student);

    if (student) {
      const emailHtml = `
        <h2>Status Update</h2>
        <p>Hi ${student.name},</p>
        <p>The status of your grievance <strong>"${
          grievance.title
        }"</strong> has been updated to:</p>
        <h3 style="color: blue;">${status}</h3>
        <p>Officer Note: <em>${
          internalNotes
            ? "Internal Review Updated"
            : "Status changed by officer."
        }</em></p>
        <br/>
        <p>Log in to view details: <a href="${
          process.env.CLIENT_URL
        }">Resolve App</a></p>
      `;

      sendEmail(student.email, `Status Updated: ${grievance.title}`, emailHtml);
    }

    res.json(grievance);
  } catch (error) {
    res.status(500).json({ message: "🔴 Server Error." });
  }
};

// @desc    Upvote/Undo Upvote a Grievance
// @route   PUT /grievances/:id/upvote
// @access  Private (Student Only)
export const toggleUpvote = async (req, res) => {
  try {
    const grievance = await Grievance.findById(req.params.id);

    if (!grievance) {
      return res.status(404).json({ message: "🔴 Grievance not found." });
    }

    // Check if already upvoted
    const upIndex = grievance.upvotes.indexOf(req.user._id);

    if (upIndex === -1) {
      // Not upvoted yet -> Add upvote
      grievance.upvotes.push(req.user._id);
      // Remove from downvotes if exists
      const downIndex = grievance.downvotes.indexOf(req.user._id);
      if (downIndex !== -1) grievance.downvotes.splice(downIndex, 1);
    } else {
      // Already upvoted -> Remove upvote (Toggle off)
      grievance.upvotes.splice(upIndex, 1);
    }

    await grievance.save();
    res.json({
      upvotes: grievance.upvotes,
      downvotes: grievance.downvotes,
      priority: calculatePriority(grievance.upvotes.length),
    });
  } catch (error) {
    res.status(500).json({ message: "🔴 Server Error." });
  }
};

// @desc    Downvote/Undo Downvote a Grievance
// @route   PUT /grievances/:id/downvote
// @access  Private (Student Only)
export const toggleDownvote = async (req, res) => {
  try {
    const grievance = await Grievance.findById(req.params.id);

    if (!grievance) {
      return res.status(404).json({ message: "🔴 Grievance not found." });
    }

    // Check if already downvoted
    const downIndex = grievance.downvotes.indexOf(req.user._id);

    if (downIndex === -1) {
      // Not downvoted yet -> Add downvote
      grievance.downvotes.push(req.user._id);
      // Remove from upvotes if exists
      const upIndex = grievance.upvotes.indexOf(req.user._id);
      if (upIndex !== -1) grievance.upvotes.splice(upIndex, 1);
    } else {
      // Already downvoted -> Remove downvote (Toggle off)
      grievance.downvotes.splice(downIndex, 1);
    }

    await grievance.save();
    res.json({
      upvotes: grievance.upvotes,
      downvotes: grievance.downvotes,
      priority: calculatePriority(grievance.upvotes.length),
    });
  } catch (error) {
    res.status(500).json({ message: "🔴 Server Error." });
  }
};

// @desc    Get Leaderboard based on grievance reports, upvotes, and downvotes
// @route   GET /grievances/leaderboard
// @access  Private
export const getLeaderboard = async (req, res) => {
  try {
    const leaderboard = await Grievance.aggregate([
      {
        $group: {
          _id: "$student",
          grievanceCount: { $sum: 1 },
          totalUpvotes: { $sum: { $size: "$upvotes" } },
          totalDownvotes: { $sum: { $size: "$downvotes" } },
        },
      },
      {
        $project: {
          _id: 1,
          grievanceCount: 1,
          totalUpvotes: 1,
          totalDownvotes: 1,
          score: {
            $subtract: ["$totalUpvotes", "$totalDownvotes"],
          },
        },
      },
      { $sort: { score: -1 } },
      // Shows all users ranked by score (no limit)
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $project: {
          username: "$user.username",
          name: "$user.name",
          score: 1,
          grievanceCount: 1,
          totalUpvotes: 1,
          totalDownvotes: 1,
        },
      },
    ]);

    res.json(leaderboard);
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    res.status(500).json({ message: "🔴 Server Error." });
  }
};

// @desc    Analyze uploaded image on the fly
// @route   POST /grievances/analyze-image
// @access  Private (Student)
export const analyzeUploadedImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image provided" });
    }
    const aiImageDescription = await analyzeImage(req.file.path, req.file.mimetype);
    
    // Delete the temporary file used for analysis to save space
    fs.unlinkSync(req.file.path);
    
    res.json({ description: aiImageDescription });
  } catch (error) {
    console.error("Error analyzing uploaded image:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

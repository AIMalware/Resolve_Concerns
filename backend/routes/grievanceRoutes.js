import express from "express";
import {
  createGrievance,
  getMyGrievances,
  getAllGrievances,
  getSingleGrievance,
  addComment,
  deleteComment,
  updateStatus,
  toggleUpvote,
  toggleDownvote,
  getLeaderboard,
  analyzeUploadedImage,
} from "../controllers/grievanceController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Student Routes
// Used verifyToken (protect) here to ensure they are logged in - upload.single("evidence")
router.post("/", protect, upload.single("evidence"), createGrievance);
router.post("/analyze-image", protect, upload.single("evidence"), analyzeUploadedImage);
router.get("/my-grievances", protect, getMyGrievances);

// Admin/Officer Routes
// Add 'authorize' to ensure only specific roles can see ALL tickets
// Allowed students too see Grievance List without sensitive data for UpVote (Access control will be handled inside the controller)
router.get("/", protect, getAllGrievances);

// Leaderboard
router.get("/leaderboard", protect, getLeaderboard);

// Get Single Ticket (Anyone involved)
router.get("/:id", protect, getSingleGrievance);

// Add Comment (Student or Officer)
router.post("/:id/comment", protect, addComment);

// Delete Comment or Reply
router.delete("/:id/comment/:commentId/:replyId", protect, deleteComment);
router.delete("/:id/comment/:commentId", protect, deleteComment);

// Update Status (Officer Only)
router.put("/:id/status", protect, authorize("admin", "officer"), updateStatus);

// Vote Routes
router.put("/:id/upvote", protect, toggleUpvote);
router.put("/:id/downvote", protect, toggleDownvote);

export default router;

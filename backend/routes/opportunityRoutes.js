import express from "express";
import {
  createOpportunity,
  getAllOpportunities,
  getOpportunityById,
  applyToOpportunity,
} from "../controllers/opportunityController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, authorize("admin"), createOpportunity);
router.get("/", protect, getAllOpportunities);
router.get("/:id", protect, getOpportunityById);
router.post("/:id/apply", protect, authorize("student"), applyToOpportunity);

export default router;

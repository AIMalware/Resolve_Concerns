import Opportunity from "../models/Opportunity.js";

export const createOpportunity = async (req, res) => {
  try {
    const { title, description, lastDateToRegister, eventConductingDate, teamSize, link } = req.body;
    const teamSizeNumber = Number(teamSize);

    if (
      !title ||
      !lastDateToRegister ||
      !eventConductingDate ||
      !link ||
      Number.isNaN(teamSizeNumber) ||
      teamSizeNumber < 1
    ) {
      return res.status(400).json({ message: "Please fill all required fields with valid team size." });
    }

    const opportunity = await Opportunity.create({
      title,
      description,
      lastDateToRegister,
      eventConductingDate,
      teamSize: teamSizeNumber,
      link,
      postedBy: req.user._id,
    });

    res.status(201).json(opportunity);
  } catch (error) {
    console.error("Error creating opportunity:", error);
    res.status(500).json({ message: "Server Error." });
  }
};

export const getAllOpportunities = async (req, res) => {
  try {
    const opportunities = await Opportunity.find({})
      .populate("postedBy", "name email role")
      .sort({ createdAt: -1 });

    if (req.user.role === "student") {
      const sanitized = opportunities.map((opportunity) => {
        const hasApplied = opportunity.applications.some(
          (app) => app.student.toString() === req.user._id.toString()
        );

        return {
          ...opportunity.toObject(),
          applications: undefined,
          hasApplied,
          applicationCount: opportunity.applications.length,
        };
      });

      return res.json(sanitized);
    }

    res.json(opportunities);
  } catch (error) {
    console.error("Error fetching opportunities:", error);
    res.status(500).json({ message: "Server Error." });
  }
};

export const getOpportunityById = async (req, res) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id).populate(
      "postedBy",
      "name email role"
    );

    if (!opportunity) {
      return res.status(404).json({ message: "Opportunity not found." });
    }

    if (req.user.role === "student") {
      const hasApplied = opportunity.applications.some(
        (app) => app.student.toString() === req.user._id.toString()
      );
      return res.json({
        ...opportunity.toObject(),
        applications: undefined,
        hasApplied,
        applicationCount: opportunity.applications.length,
      });
    }

    res.json(opportunity);
  } catch (error) {
    console.error("Error fetching opportunity:", error);
    res.status(500).json({ message: "Server Error." });
  }
};

export const applyToOpportunity = async (req, res) => {
  try {
    const { leaderName, leaderUsn, teamSize, members } = req.body;

    const opportunity = await Opportunity.findById(req.params.id);
    if (!opportunity) {
      return res.status(404).json({ message: "Opportunity not found." });
    }

    const requiredMemberCount = Math.max(opportunity.teamSize - 1, 0);

    if (
      !leaderName ||
      !leaderUsn ||
      !teamSize ||
      !Array.isArray(members) ||
      members.length !== requiredMemberCount ||
      members.some(
        (member) =>
          !member.name ||
          !member.usn
      )
    ) {
      return res.status(400).json({
        message: `Please complete the application form with ${requiredMemberCount} team member${requiredMemberCount === 1 ? "" : "s"}.`,
      });
    }

    const alreadyApplied = opportunity.applications.some(
      (app) => app.student.toString() === req.user._id.toString()
    );
    if (alreadyApplied) {
      return res.status(400).json({ message: "You have already applied to this opportunity." });
    }

    opportunity.applications.push({
      student: req.user._id,
      leaderName,
      leaderUsn,
      teamSize,
      members,
    });

    await opportunity.save();

    res.status(201).json({ message: "Application submitted successfully." });
  } catch (error) {
    console.error("Error applying to opportunity:", error);
    res.status(500).json({ message: "Server Error." });
  }
};

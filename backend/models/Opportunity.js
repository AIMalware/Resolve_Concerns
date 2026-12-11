import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    leaderName: { type: String, required: true },
    leaderUsn: { type: String, required: true },
    teamSize: { type: Number, required: true },
    members: [
      {
        name: { type: String, required: true },
        usn: { type: String, required: true },
      },
    ],
    submittedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const opportunitySchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    lastDateToRegister: { type: Date, required: true },
    eventConductingDate: { type: Date, required: true },
    teamSize: { type: Number, required: true, min: 1 },
    link: { type: String, required: true },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    applications: [applicationSchema],
  },
  { timestamps: true }
);

const Opportunity = mongoose.model("Opportunity", opportunitySchema);
export default Opportunity;

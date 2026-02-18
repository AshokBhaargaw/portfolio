import { model, models, Schema } from "mongoose";

const ResumeSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    size: { type: Number, required: false },
    pages: { type: Number, required: false, default: 1 },
    isActive: { type: Boolean, required: true, default: false },
    uploadedAt: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true }
);

const Resume = models.Resume || model("Resume", ResumeSchema);

export default Resume;

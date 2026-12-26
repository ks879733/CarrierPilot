// import { required } from "joi";
import mongoose from "mongoose";

const jobSchema = new mongoose.Schema({
  externalId: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  company: {
    type: String,
    default: "Not specified"
  },
  city: {
    type: String,
    default: "Not specified"
  },
  type: {
    type: String,
    default: "full-time"
  },
  experienceYears: {
    type: String,
    default: null
  },
  salaryLakhsPerYear: {
     type: String,
     default: null
  },
  skills: {
    type: [String],
    default: []
  },
  government: {
    type: Boolean,
    default: false
  },
  posted: {
    type: Date,
    default: null
  },
  applicationUrl: {
    type: String,
    required: true
  },
  source: {
    type: String,
    default: "Youth4work"
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastSyncedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

jobSchema.index({
    title: "text",
    company: "text",
    skills: "text"
})

jobSchema.index({
    isActive: 1,
    posted: -1
});

const Job = mongoose.model("Job", jobSchema);
export default Job;
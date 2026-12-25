import mongoose from "mongoose";

const interviewSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    resume: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Resume",
        required: true
    },

    interviewType: {
        type: String,
        enum: ["technical", "hr", "project"],
        required: true
    },

    difficulty: {
        type: String,
        enum: ["easy", "medium", "hard"],
        default: "medium"
    },

    totalQuestions: {
        type: Number,
        default: 5
    },

    questions: [
        {
            question: String,
            userAnswer: {
                type: String,
                default: ""
            },
            evaluation: {
                score: Number,
                feedback: String,
                strengths: [String],
                improvements: [String]
            }
        }
    ],

    status: {
        type: String,
        enum: ["in-progress", "completed"],
        default: "in-progress"
    },

    finalReport: {
        type: mongoose.Schema.Types.Mixed,
        default: null
    }

}, { timestamps: true });

const Interview = mongoose.model("Interview", interviewSchema);

export default Interview;
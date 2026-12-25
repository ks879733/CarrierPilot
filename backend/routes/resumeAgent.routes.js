import express from "express"
import authMiddleware from "../middleware/auth.middleware.js";
import mongoose from "mongoose";
import Resume from "../model/resume.model.js";
import resumeAnalyzer from "../agents/resumeAnalyzer.js";

const router = express.Router();

router.post("/analyze/:resumeId", authMiddleware, async(req, res) => {
  try {
    const { resumeId } = req.params;
    if(!mongoose.Types.ObjectId.isValid(resumeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid resume Id"
      })
    }

    const resume = await Resume.findOne({
      _id: resumeId,
      user: req.user._id
    });

    if(!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found"
      });
    }

    if(!resume.structuredData) {
      return res.status(400).json({
          success: false,
          message: "Resume data is not available for analysis"
      });
    }

    if(resume.analysis && req.body?.regenerate !== true) {
      return res.status(200).json({
          success: true,
          cached: true,
          message: "Existing resume analysis fetched successfully",
          analysis: resume.analysis
      })
    }
    const analysis = await resumeAnalyzer(resume.structuredData)
    resume.analysis = analysis
    await resume.save()

    return res.status(200).json({
      success: true,
      cached: false,
      message: "Resume analyzed successfully",
      analysis
    })
  } catch (error) {
    console.error("Resume Analysis Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to analyze resume"
        });
  }
});

export default router
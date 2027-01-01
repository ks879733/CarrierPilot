import express from "express"
import mongoose from "mongoose";
import authMiddleware from "../middleware/auth.middleware.js"
import { syncJobs, syncMultipleJobs } from "../services/jobSync.service.js"
import Resume from "../model/resume.model.js";
// import e from "express";
import Job from "../model/job.model.js";
import { matchJobsWithResume } from "../services/jobMatching.service.js";
import SavedJob from "../model/savedJob.model.js";
import buildResumeContext from "../agents/job_finder/resumeContextBuilder.js"
import jobFinderGraph from "../agents/job_finder/jobFinder.graph.js";
const router = express.Router()
router.post("/sync", authMiddleware, async(req, res) => {
  try {
    const { query, type, page = 1 } = req.body
    if(!query || !type) {
      return res.status(400).json({
        message: "Query and Type are required"
      })
    }

    const result = await syncJobs({
      query,
      type,
      page
    })

    return res.status(200).json({
      success: true,
      message: "Jobed synced successfully",
      data: result
    })
  } catch (error) {
    console.error("Job sync error", error)
    return res.status(500).json({
      message: "Job synced failed"
    })
  }
});

router.post("/sync-multiple", authMiddleware, async(req, res) => {
  try {
    const result = await syncMultipleJobs()

    return res.status(200).json({
            success: true,
            message: "Multiple jobs synced successfully",
            data: result
    });
  } catch (error) {
    console.error("Multiple Job Sync Error:", error.message);

    return res.status(500).json({
        success: false,
        message: "Multiple job sync failed"
    });
  }
});

router.get("/recommendations/:resumeId", authMiddleware, async(req, res) => {
  try {
    const { resumeId } = req.params;
    const resume = await Resume.findOne({
      _id: resumeId,
      user: req.user._id
    })

    if(!resume) {
      return res.status(404).json({
          success: false,
          message: "Resume not found"
      });
    }

    const structuredData = resume.structuredData
    if(!structuredData?.technical_skills) {
      return res.status(400).json({
        success: false,
        message: "Resume skills are not available"
      })
    }

    const jobs = await Job.find({
      isActive: true
    }).limit(1000);

    const result = matchJobsWithResume(structuredData, jobs);

    return res.status(200).json({
      success: true,
      message: "Job recommendations generated successfully",
      data: result
    })
  } catch (error) {
    console.error("Job Recommendation Error:", error.message);

    return res.status(500).json({
        success: false,
        message: "Failed to generate job recommendations"
    });
  }
});

router.post("/assistant/search", authMiddleware, async (req, res) => {
    try {
        const { resumeId, preferences = {} } = req.body;

        if (!resumeId) {
            return res.status(400).json({
                success: false,
                message: "Resume ID is required"
            });
        }

        // Fetch user's resume
        const resume = await Resume.findOne({
            _id: resumeId,
            user: req.user.id
        });

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found"
            });
        }

        if (!resume.structuredData) {
            return res.status(400).json({
                success: false,
                message: "Resume structured data not available"
            });
        }

        // Build compact resume context
        const resumeContext = buildResumeContext(
            resume.structuredData
        );

        // Execute Job Finding Agent
        const result = await jobFinderGraph.invoke({
            userId: req.user.id,
            resumeId: resume._id.toString(),
            structuredData: resume.structuredData,
            resumeContext,
            searchPreferences: preferences,
            searchQueries: [],
            toolResults: [],
            jobs: [],
            companyInformation: [],
            hrContacts: [],
            status: "processing",
            error: null
        });

        return res.status(200).json({
            success: true,
            message: "Job recommendations generated successfully",
            data: {
                resumeId: resume._id,
                searchQueries: result.searchQueries,
                totalJobs: result.jobs.length,
                jobs: result.jobs
            }
        });

    } catch (error) {
        console.error("Assistant Job Finder Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to find jobs using assistant",
            error: error.message
        });
    }
});

router.get("/:jobId", authMiddleware, async(req, res) => {
  try {
    const { jobId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid job ID"
        });
    }
    const job = await Job.findById(jobId)

    if (!job) {
        return res.status(404).json({
            success: false,
            message: "Job not found"
        });
    }

    return res.status(200).json({
        success: true,
        message: "Job details fetched successfully",
        data: {
            job
        }
    });
  } catch (error) {
    console.error("Get Job Details Error:", error.message)
     return res.status(500).json({
            success: false,
            message: "Failed to fetch job details"
        });
    
  }
})

// Save / Bookmark Job
router.post(
    "/save/:jobId",
    authMiddleware,
    async (req, res) => {
        try {
            const { jobId } = req.params;
            const userId = req.user.id;

            // Validate Job ID
            if (!mongoose.Types.ObjectId.isValid(jobId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid job ID"
                });
            }

            // Check whether job exists and is active
            const job = await Job.findOne({
                _id: jobId,
                isActive: true
            });

            if (!job) {
                return res.status(404).json({
                    success: false,
                    message: "Job not found"
                });
            }

            // Check existing bookmark
            const existingSavedJob = await SavedJob.findOne({
                user: userId,
                job: jobId
            });

            if (existingSavedJob) {
                return res.status(409).json({
                    success: false,
                    message: "Job is already saved"
                });
            }

            // Save job
            const savedJob = await SavedJob.create({
                user: userId,
                job: jobId
            });

            return res.status(201).json({
                success: true,
                message: "Job saved successfully",
                data: {
                    savedJob
                }
            });

        } catch (error) {
            console.error(
                "Save Job Error:",
                error.message
            );

            return res.status(500).json({
                success: false,
                message: "Failed to save job"
            });
        }
    }
);

// Remove Saved Job
router.delete(
    "/save/:jobId",
    authMiddleware,
    async (req, res) => {
        try {
            const { jobId } = req.params;
            const userId = req.user.id;

            // Validate Job ID
            if (!mongoose.Types.ObjectId.isValid(jobId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid job ID"
                });
            }

            // Find and delete saved job
            const savedJob = await SavedJob.findOneAndDelete({
                user: userId,
                job: jobId
            });

            if (!savedJob) {
                return res.status(404).json({
                    success: false,
                    message: "Saved job not found"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Saved job removed successfully"
            });

        } catch (error) {
            console.error(
                "Remove Saved Job Error:",
                error.message
            );

            return res.status(500).json({
                success: false,
                message: "Failed to remove saved job"
            });
        }
    }
);

export default router
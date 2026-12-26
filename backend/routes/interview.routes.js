import express from "express";
import mongoose from "mongoose";
import Joi from "joi"
import authMiddleware from "../middleware/auth.middleware.js"
import Resume from "../model/resume.model.js"
import Interview from "../model/interview.model.js"
import interviewWorkflow from "../agents/interview/interview.graph.js";
const router = express.Router()


const startInterviewSchema = Joi.object({
  resumeId: Joi.string().hex().length(24).required(),

  interviewType: Joi.string()
      .valid("technical", "hr", "project")
      .required(),

  difficulty: Joi.string()
      .valid("easy", "medium", "hard")
      .default("medium"),

  totalQuestions: Joi.number()
      .integer()
      .min(1)
      .max(10)
      .default(5)
})

router.post("/start", authMiddleware, async(req, res) => {

  const {error, value} = startInterviewSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true
  });

  if(error) {
     return res.status(400).json({
        success: false,
        message: "Invalid interview details",
        errors: error.details.map((item) => item.message)
    });
  }
  try {
    const { resumeId, interviewType, difficulty, totalQuestions } = value
     if (!mongoose.Types.ObjectId.isValid(resumeId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid resume ID"
            });
      }

    const resume = await Resume.findOne({
      _id: resumeId,
      user: req.user._id
    })

    if (!resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found"
            });
    }

    if(!resume.structuredData) {
      return res.status(400).json({
        success: false,
        message: "Resume data is not available"
      })
    }


    const interview = await Interview.create({
      user: req.user._id,
      resume: resume._id,
      interviewType,
      difficulty,
      totalQuestions
    });

    const initialState = {
      action: "start",
      userId: req.user._id.toString(),
      resumeId: resume._id.toString(),

      interviewType,
      difficulty,
      totalQuestions,

      structuredData: resume.structuredData,

      currentQuestion: "",
      currentQuestionNumber: 0,

      questions: [],

      userAnswer: "",
      evaluation: null,

      status: "in-progress",
      finalReport: null
    }
    
    const result = await interviewWorkflow.invoke(initialState);
    if (!result.currentQuestion?.trim()) {
        await Interview.findByIdAndDelete(interview._id);

        return res.status(500).json({
            success: false,
            message: "Failed to generate interview question"
        });
    }
    interview.questions = result.questions

    await interview.save()


    return res.status(200).json({
      success: true,
      message: "Interview started successfully",
      interviewId: interview._id,
      question: result.currentQuestion,
      questionNumber: result.currentQuestionNumber
    });
  } catch (error) {
    console.error("Start Interview Error:", error);

    return res.status(500).json({
        success: false,
        message: "Failed to start interview"
    });
  }
});

// Submit Interview Answer
router.post("/:interviewId/answer", authMiddleware, async (req, res) => {
    try {
        const { interviewId } = req.params;
        const { answer } = req.body;

        // Validate interview ID
        if (!mongoose.Types.ObjectId.isValid(interviewId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid interview ID"
            });
        }

        // Validate answer
        if (
            typeof answer !== "string" ||
            !answer.trim() ||
            answer.trim().length > 5000
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid answer"
            });
        }

        // Find interview belonging to logged-in user
        const interview = await Interview.findOne({
            _id: interviewId,
            user: req.user._id
        });

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: "Interview not found"
            });
        }

        // Check interview status
        if (interview.status !== "in-progress") {
            return res.status(400).json({
                success: false,
                message: "This interview is already completed"
            });
        }

        // Get current question
        const lastQuestion =
            interview.questions[interview.questions.length - 1];
        if (!lastQuestion?.question?.trim()) {
            return res.status(409).json({
                success: false,
                message: "Current interview question is missing. Please restart the interview."
            });
        }
        if (!lastQuestion || lastQuestion.userAnswer) {
            return res.status(400).json({
                success: false,
                message: "No unanswered question available"
            });
        }

        // Fetch resume data
        const resume = await Resume.findOne({
            _id: interview.resume,
            user: req.user._id
        });

        if (!resume || !resume.structuredData) {
            return res.status(404).json({
                success: false,
                message: "Resume data not found"
            });
        }

        // Prepare LangGraph state
        const inputState = {
            action: "evaluate",

            userId: req.user._id.toString(),
            resumeId: interview.resume.toString(),

            interviewType: interview.interviewType,
            difficulty: interview.difficulty,
            totalQuestions: interview.totalQuestions,

            structuredData: resume.structuredData,

            currentQuestion: lastQuestion.question,
            currentQuestionNumber: interview.questions.length,

            questions: interview.questions.map((item) => ({
                question: item.question,
                userAnswer: item.userAnswer || "",
                evaluation: item.evaluation || null
            })),

            userAnswer: answer.trim(),
            evaluation: null,

            status: interview.status,
            finalReport: interview.finalReport
        };

        // Execute LangGraph evaluation node
        const result = await interviewWorkflow.invoke(inputState);

        console.log("Current Question:", result.currentQuestion);
        console.log("Question Number:", result.currentQuestionNumber);
        if (
            result.status !== "completed" &&
            !result.currentQuestion?.trim()
        ) {
            return res.status(500).json({
                success: false,
                message: "Failed to generate the next interview question"
            });
}
        // Save updated questions
        interview.questions = result.questions;
        if(result.status === "completed") {
          interview.status = result.status;
          interview.finalReport = result.finalReport;
          await interview.save();

          return res.status(200).json({
            success: true,
            message: "Interview completed successfully",
            evaluation: result.evaluation,
            finalReport: result.finalReport
          })
        }

        await interview.save()
        return res.status(200).json({
            success: true,
            message: "Answer evaluated successfully",

            evaluation: result.evaluation,

            nextQuestion: result.currentQuestion,

            questionNumber: result.currentQuestionNumber,

            totalQuestions: interview.totalQuestions
        });

    } catch (error) {
        console.error("Submit Answer Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to evaluate answer"
        });
    }
});


router.get("/history", authMiddleware, async(req, res) => {
    try {
        const interviews = await Interview.find({
            user: req.user._id
        }).populate("resume", "fileName").sort({ createdAt: -1 })

        return res.status(200).json({
            success: true,
            totalInterviews: interviews.length,
            interviews
        });
    } catch (error) {
        console.error("Get interview hostory error", error)

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch interview history'
        })
    }
});

//Getting single interview details

router.get("/:interviewId", authMiddleware, async(req, res) => {
    try {
        const { interviewId } = req.params
        if(!mongoose.Types.ObjectId.isValid(interviewId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid interview ID"
            });
        }

        const interview = await Interview.findOne({
            _id: interviewId,
            user: req.user._id
        }).populate("resume", "fileName fileUrl");

        if(!interview) {
            return res.status(404).json({
                success: false,
                message: "Interview not found"
            })
        }

        return res.status(200).json({
            success: true,
            interview
        })


    } catch (error) {
        console.error("Get single interview details error", error)
        return res.status(500).json({
            success: false,
            message: "Failed to fetch interview details"
        });
    }
});

//interview delete route

router.delete("/:interviewId", authMiddleware, async(req, res) => {
    try {
        const  { interviewId } =req.params
        if(!mongoose.Types.ObjectId.isValid(interviewId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid inerview ID"
            })
        }

        const interview = await Interview.findOneAndDelete({
            _id: interviewId,
            user: req.user._id
        });

        if(!interview) {
            return res.status(404).json({
                success: false,
                message: "Interview not found"
            })
        }

        return res.status(200).json({
            success: true,
            message: "Interview deleted successfully"
        })
    } catch (error) {
        console.error("Delete interview error", error)
        return res.status(500).json({
            success: false,
            message: "Failed to delete interview"
        })
    }
})

export default router
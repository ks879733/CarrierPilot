import express from "express";
import mongoose from "mongoose";
import Resume from "../model/resume.model.js";
import authMiddleware from "../middleware/auth.middleware.js";
import upload from "../config/multer.js";
import extractPdfText from "../utils/extractPDFText.js";
import uploadToCloudinary from "../utils/uploadCloudinary.js";
import cloudinary from "../config/cloudinory.js";
import structuredResume from "../utils/structureResume.js";

const router = express.Router()

router.post("/upload",authMiddleware, upload.single("resume"), async(req, res) => {
  let uploadedFile;
  try {
    if(!req.file) {
      return res.status(400).json({
          success: false,
          message: "Please upload a PDF resume"
      });
    }
    const extractData = await extractPdfText(req.file.buffer);

    if(!extractData.text) {
      return res.status(400).json({
        success: false,
        message: "No readable text found in PDF"
    });
    }

    const structuredData = await structuredResume(extractData.text)
    const publicId = `resume-${req.user._id}-${Date.now()}.pdf`;
    uploadedFile = await uploadToCloudinary(
      req.file.buffer,
      publicId
    );

    const resume = await Resume.create({
        user: req.user._id,
        fileName: req.file.originalname,
        fileUrl: uploadedFile.url,
        publicId: uploadedFile.publicId,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,

        extractedData: {
          text: extractData.text,
          totalPages: extractData.totalPages
        },

        structuredData: structuredData
    });
    return res.status(201).json({
        success: true,
        message: "Resume uploaded successfully",
        resume
    });
  } catch (error) {
    if (uploadedFile?.publicId) {
        await cloudinary.uploader.destroy(
            uploadedFile.publicId,
            { resource_type: "raw" }
        ).catch(() => {});
    }
    console.error("Resume Upload Error:", error);

    return res.status(500).json({
        success: false,
        message: "Resume upload failed"
    });
  }
});

router.get("/my-resume",authMiddleware, async(req, res) => {
  try {
    const resume = await Resume.find({
      user: req.user._id
    }).sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      message: "Resumes fetched successfully",
      totalResumes: resume.length,
      resume
    })
  } catch (error) {
    console.log("Get Resumes Error:", error);

      return res.status(500).json({
          success: false,
          message: "Failed to fetch resumes"
      });
  }
});

router.delete("/:resumeId", authMiddleware, async(req, res) => {
  try {
    const { resumeId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(resumeId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid resume ID"
            });
        }
    const resume = await Resume.findOne({
      _id:resumeId,
      user: req.user._id
    });

    if(!resume) {
      return res.status(404).json({
        success: false,
        message: 'resume not found'
      })
    }
    try {
      await cloudinary.uploader.destroy(resume.publicId, {
        resource_type: "raw"
      });
      
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "resume deletion failed"
      })
    }

    await Resume.findByIdAndDelete(resumeId);

    return res.status(200).json({
      success: true,
      message: "Resume delete successfully"
    })
  } catch (error) {
    console.error("Delete Resume Error:", error);

      return res.status(500).json({
          success: false,
          message: "Failed to delete resume"
      });
  }
})

export default router
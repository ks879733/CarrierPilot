const buildResumeContext = (structuredData) => {
    if (!structuredData || typeof structuredData !== "object") {
        throw new Error("Valid structured resume data is required");
    }

    // Extract technical skills
    const technicalSkills = Object.values(
        structuredData.technical_skills || {}
    ).flat().filter(Boolean);

    // Extract project information
    const projects = (structuredData.projects || []).map(project => ({
        name: project.name || "",
        technologies: project.technologies || [],
        description: (project.description || []).slice(0, 2)
    }));

    // Extract education
    const education = (structuredData.education || []).map(item => ({
        degree: item.degree || "",
        institution: item.institution || "",
        year: item.year || "",
        cgpa: item.cgpa || "",
        percentage: item.percentage || ""
    }));

    // Extract internship experience
    const experience = (
        structuredData.internship_experience || []
    ).map(item => ({
        position: item.position || "",
        company: item.company || "",
        duration: item.duration || "",
        description: (item.description || []).slice(0, 2)
    }));

    // Create compact resume context
    const resumeContext = {
        targetRole: structuredData.title || "",

        professionalSummary:
            structuredData.professional_summary || "",

        location: structuredData.location || "",

        technicalSkills: [...new Set(technicalSkills)],

        education,

        projects,

        experience,

        experienceLevel: experience.length > 0
            ? "Internship Experience"
            : "Fresher"
    };

    return resumeContext;
};

export default buildResumeContext;
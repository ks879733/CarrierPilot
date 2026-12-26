// Normalize skill names for comparison
const skillsAlias = {
  "reactjs": "react",
  "react.js": "react",

  "nodejs": "node",
  "node.js": "node",
  "node dot js": "node",

  "html5": "html",

  "css3": "css",

  "js": "javascript",

  "rest api": "rest apis",

  "mongo": "mongodb"
}

const normalizeSkill = (skill) => {
    const normalized = skill
        .toLowerCase()
        .trim()
        .replace(/\s+/g, " ");


    return skillsAlias[normalized] || normalized;

};


// Extract skills from resume
const extractResumeSkills = (structuredData) => {

    const technicalSkills = Object.values(
        structuredData.technical_skills || {}
    ).flat();

    const projectSkills = (
        structuredData.projects || []
    ).flatMap(project => project.technologies || []);

    return [
        ...new Set(
            [...technicalSkills, ...projectSkills]
                .filter(skill => typeof skill === "string")
                .map(normalizeSkill)
        )
    ];
};


// Check whether a job is suitable for freshers
const isEligibleJob = (job) => {

    const title = (job.title || "").toLowerCase();

    const experience = job.experienceYears;

    // Exclude clearly senior-level positions
    const seniorKeywords = [
        "senior",
        "sr.",
        "lead",
        "manager",
        "principal",
        "architect",
        "director",
        "head of",
        "staff engineer"
    ];

    const isSeniorRole = seniorKeywords.some(keyword =>
        title.includes(keyword)
    );

    if (isSeniorRole) {
        return false;
    }

    // Check explicit experience requirement
    if (experience !== null && experience !== undefined) {

        const experienceText = String(experience).toLowerCase();

        const numbers = experienceText.match(/\d+/g);

        if (numbers) {
            const maxExperience = Math.max(
                ...numbers.map(Number)
            );

            if (maxExperience > 2) {
                return false;
            }
        }
    }

    return true;
};

// Match resume with a single job
const calculateJobMatch = (resumeSkills, job) => {

    const jobSkills = [
        ...new Set(
            (job.skills || [])
                .filter(skill => typeof skill === "string")
                .map(normalizeSkill)
        )
    ];

    const matchingSkills = jobSkills.filter(skill =>
        resumeSkills.includes(skill)
    );

    const missingSkills = jobSkills.filter(skill =>
        !resumeSkills.includes(skill)
    );

    const matchScore = jobSkills.length > 0
        ? Math.round(
            (matchingSkills.length / jobSkills.length) * 100
        )
        : 0;

    return {
        jobId: job._id,
        title: job.title,
        company: job.company,
        city: job.city,
        type: job.type,
        applicationUrl: job.applicationUrl,

        matchScore,

        matchingSkills,
        missingSkills
    };
};


// Main matching function
export const matchJobsWithResume = (structuredData, jobs) => {

    // 1. Extract resume skills
    const resumeSkills = extractResumeSkills(structuredData);

    const eligibleJobs = jobs.filter(isEligibleJob)

    // 2. Match every job
    const matchedJobs = eligibleJobs.map(job => calculateJobMatch(resumeSkills, job));

    const recommendations = matchedJobs.filter(job=>
      job.matchScore >= 30 
    );

    recommendations.sort((a, b) => {
       if (
            a.type === "internship" &&
            b.type !== "internship"
        ) {
            return -1;
        }

        if (
            b.type === "internship" &&
            a.type !== "internship"
        ) {
            return 1;
        }

        return b.matchScore - a.matchScore;
    });

    return {
    totalJobs: recommendations.length,
    resumeSkills,
    recommendations
    }

    // 3. Sort by highest match score
   

   
};
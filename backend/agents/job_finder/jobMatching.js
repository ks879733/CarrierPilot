const normalizeText = (text = "") => {
    return text
        .toLowerCase()
        .replace(/\.js/g, "")
        .replace(/[^a-z0-9\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
};

const calculateJobMatch = (job, resumeContext) => {

    const resumeSkills = resumeContext.technicalSkills || [];

    const jobText = normalizeText(
        `${job.title} ${job.content}`
    );

    const matchingSkills = [];
    const missingSkills = [];

    for (const skill of resumeSkills) {

        const normalizedSkill = normalizeText(skill);

        if (jobText.includes(normalizedSkill)) {
            matchingSkills.push(skill);
        } else {
            missingSkills.push(skill);
        }
    }

    const matchScore = resumeSkills.length > 0
        ? Math.round(
            (matchingSkills.length / resumeSkills.length) * 100
        )
        : 0;

    return {
        ...job,
        matchScore,
        matchingSkills,
        missingSkills
    };
};

export const matchJobsWithResume = (jobs, resumeContext) => {

    if (!Array.isArray(jobs)) {
        throw new Error("Jobs must be an array");
    }

    const matchedJobs = jobs.map(job =>
        calculateJobMatch(job, resumeContext)
    );

    return matchedJobs.sort(
        (a, b) => b.matchScore - a.matchScore
    );
};
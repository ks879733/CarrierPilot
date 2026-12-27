import Job from '../model/job.model.js'

const YOUTH4WORK_API =
    "https://mcp.youth4work.com/api/v1/public/tools/search_jobs";

export const syncJobs = async ({ query, type, page = 1 }) => {
    try {
        // 1. Fetch jobs from Youth4work
        const response = await fetch(YOUTH4WORK_API, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                query,
                type,
                page
            })
        });

        if (!response.ok) {
            throw new Error(
                `Youth4work API failed: ${response.status}`
            );
        }

        const data = await response.json();
        console.log("Youthwork response", data)
        // 2. Validate API response
        if (!Array.isArray(data.results)) {
            throw new Error("Invalid job API response");
        }

        const jobs = data.results;

        // 3. Normalize jobs
        const operations = jobs
            .filter(job => job.id && job.title && job.url)
            .map(job => ({
                updateOne: {
                    filter: {
                        externalId: String(job.id)
                    },

                    update: {
                        $set: {
                            title: job.title,
                            company: job.company || "Not specified",
                            city: job.city || "Not specified",
                            type: job.type || "full-time",

                            experienceYears:
                                job.experienceYears ?? null,

                            salaryLakhsPerYear:
                                job.salaryLakhsPerYear ?? null,

                            skills: (job.skills || "")
                                .split(",")
                                .map(skill => skill.trim())
                                .filter(Boolean),

                            government: Boolean(job.government),

                            posted: job.posted
                                ? new Date(job.posted)
                                : null,

                            applicationUrl: job.url,
                            source: "Youth4work",
                            isActive: true,
                            lastSyncedAt: new Date()
                        }
                    },

                    upsert: true
                }
            }));

        // 4. Save/update jobs in MongoDB
        let result = null;

        if (operations.length > 0) {
            result = await Job.bulkWrite(operations, {
                ordered: false
            });
        }

        // 5. Return sync summary
        return {
            success: true,
            fetched: jobs.length,
            validJobs: operations.length,
            inserted: result?.upsertedCount || 0,
            modified: result?.modifiedCount || 0,
            page: data.page,
            hasMore: data.hasMore
        };

    } catch (error) {
        console.error("Job Sync Error:", error.message);
        throw error;
    }
};

export const syncMultipleJobs = async () => {
    const searchQueries = [
        { query: "developer", type: "internship" },
        { query: "JavaScript", type: "internship" },
        { query: "React", type: "internship" },
        { query: "Node.js", type: "internship" },
        { query: "Python", type: "internship" },
        { query: "software engineer", type: "full-time" },
        { query: "frontend developer", type: "full-time" },
        { query: "backend developer", type: "full-time" },
        { query: "AIML engineer", type: "full-time" },
        { query: "Data Analytic AI", type: "internship" },
    ];

    const MAX_PAGES_PER_QUERY = 10;

    const summary = {
        totalFetched: 0,
        totalValid: 0,
        totalInserted: 0,
        totalModified: 0,
        searches: []
    };

    for (const search of searchQueries) {
        let page = 1;

        const searchSummary = {
            query: search.query,
            type: search.type,
            fetched: 0,
            inserted: 0,
            modified: 0
        };

        try {
            while (page <= MAX_PAGES_PER_QUERY) {
                const result = await syncJobs({
                    query: search.query,
                    type: search.type,
                    page
                });
                await new Promise(resolve => setTimeout(resolve, 1000));

                searchSummary.fetched += result.fetched;
                searchSummary.inserted += result.inserted;
                searchSummary.modified += result.modified;

                summary.totalFetched += result.fetched;
                summary.totalValid += result.validJobs;
                summary.totalInserted += result.inserted;
                summary.totalModified += result.modified;

                if (!result.hasMore) {
                    break;
                }

                page++;
            }

        } catch (error) {
            console.error(
                `Failed search: ${search.query}`,
                error.message
            );

            searchSummary.error = error.message;
        }

        summary.searches.push(searchSummary);
    }

    return {
        success: true,
        summary
    };
};
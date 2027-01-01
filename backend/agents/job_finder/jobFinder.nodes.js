// import { json } from "zod";
import groq from "../../config/groq.js"
import { searchWeb } from "./jobFinder.tools.js";
import { matchJobsWithResume } from "./jobMatching.js";

export const generateSearchQuery = async (state) => {
    try {
        const currentYear = new Date().getFullYear();

        const prompt = `
        You are an expert job search query generator.

        Based on the following resume information, generate exactly 5
        web search queries for finding relevant jobs.

        Resume Context:
        ${JSON.stringify(state.resumeContext)}

        Rules:
        1. Focus on fresher and internship opportunities.
        2. Prefer jobs relevant to the candidate's technical skills.
        3. Focus on India and remote opportunities.
        4. Use the current year: ${currentYear}.
        5. Never generate queries containing past years.
        6. Return only valid JSON.

        Required JSON format:
        {
          "searchQueries": [
            "query 1",
            "query 2",
            "query 3",
            "query 4",
            "query 5"
          ]
        }
        `;

        const response = await groq.chat.completions.create({
            model: "openai/gpt-oss-20b",
            messages: [
                {
                    role: "user",
                    content: prompt
                }
            ],
            temperature: 0.2,
            max_completion_tokens: 500,
            reasoning_effort: "low",
            include_reasoning: false
        });
       
        const content = response.choices[0]?.message?.content;

        if (!content) {
            throw new Error("Groq returned empty content");
        }

        const cleanedContent = content
            .replace(/```json/gi, "")
            .replace(/```/g, "")
            .trim();

        const parsedData = JSON.parse(cleanedContent);

        if (!Array.isArray(parsedData.searchQueries)) {
            throw new Error("Invalid searchQueries format");
        }

        

        return {
            searchQueries: parsedData.searchQueries
        };

    } catch (error) {
        console.error("Search Query Generation Error:", error.message);
        throw error;
    }
};

export const searchJobOnWeb = async(state) => {
  try {
    const queries = state.searchQueries || []
    if(!queries.length) {
       throw new Error("No search query found")
    }
    const allResult = []

    for(const query of queries.slice(0, 5)) {
      const response = await searchWeb({
        query,
        maxResults: 5
      });
      
      if(response.success && response.results.length >0) {

        allResult.push({
          query,
          result: response?.results

        })

      }

    }
    
    return {
      toolResults: allResult
    }

  } catch (error) {
    console.error("web search node error", error.message);
    throw error;
  }
}

export const matchJobs = async(state) => {
  try {
    
    const jobs = (state.toolResults || []).flatMap(item=>item.result || []);

   
    

    const matchedJob = matchJobsWithResume(
      jobs,
      state.resumeContext
    )

    const enrichedJobs = matchedJob.map(job => extractCompanyDetails(job))
   
    

    
    return {
      jobs: enrichedJobs,
      companyInformation: enrichedJobs.map(job =>
          job.companyInformation
      ),

      hrContact: enrichedJobs.map(job =>
          job.hrContact
      )
    }
  } catch (error) {
     console.error("Job Matching Error:", error.message);
     throw error;
  }
}

export const extractCompanyDetails = (job) => {
  const content = job.content || "";

  const companyMatch = content.match(
    /(?:Company Name|Company)\s*:\s*([^\n\r]+)/i
  );
  const emailMatches = content.match(
      /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g
  ) || [];
  const websiteMatch = content.match(
    /(?:Company Website|Official Website|Website)\s*:\s*(https?:\/\/[^\s]+)/i
  );
  const recruiterEmail = emailMatches.find(email =>
    /hr|career|careers|recruit|hiring|jobs|talent/i.test(email)
  ) || null;

  return {
    ...job,
    companyInformation: {
      companyName: companyMatch ? companyMatch[1].trim() : null,

      website: websiteMatch ? websiteMatch[1].replace(/[.,)\]]+$/, "") : null
    },

    hrContact: {
      email: recruiterEmail 
    }
  };
}
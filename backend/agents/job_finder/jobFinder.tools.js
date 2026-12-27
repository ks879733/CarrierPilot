

// export const searchWeb = async({ query, maxResults = 5 }) => {
//   try {
//     if(!process.env.TAVILY_API_KEY) {
//       throw new Error("Tavily api key missing")
//     }

//     if(!query || typeof query !== 'string') {
//       throw new Error("Search query is required")
//     }

//     const response = await fetch(
//       "https://api.tavily.com/search",{
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${process.env.TAVILY_API_KEY}`
//         },
//         body: JSON.stringify({
//           query,
//           topic: "general",
//           search_depth: "basic",
//           max_results: Math.min(maxResults, 10),
//           include_answer: false,
//           include_raw_content: false
//         })
//       }
//     )

//     if(!response.ok) {
//       const errorData = await response.text();
//       throw new Error(`Tavily API Error: ${errorData}`);
//     }

//     const data = await response.json()

//     const results = (data.results || []).map((item) => ({
//         title: item.title,
//         url: item.url,
//         content: item.content,
//         score: item.score
//     }));


//     return {
//       success: true,
//       query:data.query,
//       totalResult: results.length,
//       results

//     }
//   } catch (error) {
//     console.error("Web Job Search Error:", error.message);
//     throw error;
//   }
// }   
import groq from "../config/groq.js"

const resumeAnalyzer = async(structuredData) => {
  const response = await groq.chat.completions.create({
    model: "openai/gpt-oss-120b",


    messages: [
      {
        role: "system",
        content: `
        You are a professional resume evaluator.

          Analyze the provided structured resume.

          Evaluate these categories:
          1. Skills - 25 marks
          2. Experience - 25 marks
          3. Projects - 25 marks
          4. Education - 10 marks
          5. Resume Presentation - 15 marks

          Rules:
          - Give scores based only on available evidence.
          - Do not invent information.
          - Do not assume missing information is automatically bad.
          - Provide practical improvement suggestions.
          - Return valid JSON only.

          Return this JSON structure:

          {
              "overallScore": 0,
              "summary": "",
              "strengths": [],
              "weaknesses": [],
              "skillsEvaluation": {
                  "score": 0,
                  "strongSkills": [],
                  "missingSkills": [],
                  "suggestions": []
              },
              "experienceEvaluation": {
                  "score": 0,
                  "feedback": []
              },
              "projectEvaluation": {
                  "score": 0,
                  "feedback": []
              },
              "educationEvaluation": {
                  "score": 0,
                  "feedback": []
              },
              "presentationEvaluation": {
                  "score": 0,
                  "feedback": []
              },
              "suggestions": [],
              "missingInformation": []
          }
                
        `
      },
      {
        role: "user",
        content: JSON.stringify(structuredData)
      }
    ],

    response_format: {
      type: "json_object"
    },

    temperature: 0,
    max_tokens: 2500
  });

  return JSON.parse(response.choices[0].message.content);
};

export default resumeAnalyzer
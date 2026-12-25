import groq from "../config/groq.js"

const structuredResume = async(resumeText) => {
  const response = await groq.chat.completions.create({
    model: "openai/gpt-oss-20b",

    messages: [
      {
        role: "system",
        content: `
              You are a professional resume data extraction assistant.

              Extract information from the provided resume text.

              Rules:
              1. Extract only information present in the resume.
              2. Never invent missing information.
              3. Keep missing string fields empty.
              4. Keep missing arrays empty.
              5. Return valid JSON only.
              6. Preserve the original meaning.
          `
      },
      {
        role: "user",
        content: `Extract structured information from this resume:\n\n${resumeText}`
      }
    ],
    response_format: {
      type: "json_object"
    },

    temperature: 0,
    max_tokens: 2000
  });

  return JSON.parse(response.choices[0].message.content)
}

export default structuredResume
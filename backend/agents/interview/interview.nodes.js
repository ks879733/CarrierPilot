import groq from "../../config/groq.js"

export const generateQuestions = async(state) => {
  try {
    const response = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      include_reasoning: false,
      reasoning_effort: "low",
      max_completion_tokens: 500,

      messages: [
        {
          role: "system",
          content:`
            You are a professional technical interviewer.

            Generate one interview question based on the candidate's resume.

            Rules:
            1. Consider the candidate's skills and projects.
            2. Follow the requested interview type.
            3. Follow the requested difficulty.
            4. Generate only one question.
            5. Do not repeat previous questions.
            6. Return only the question, without explanations.
          `
        },
        {
          role: "user",
          content: `
            Interview Type: ${state.interviewType}
            Difficulty: ${state.difficulty}

            Resume Information:
            ${JSON.stringify(state.structuredData)}

            Previous Questions:
            ${JSON.stringify(state.questions)}
          `
        }
      ],
      temperature: 0.7,
      max_tokens: 200
    });

    const question = response.choices[0].message.content.trim()
    if (!question) {
        throw new Error("Groq returned an empty interview question");
    }


    console.log("Generated Question:", question);
    console.log("Groq Response:", response.choices[0].message);
    return {
            currentQuestion: question,

            currentQuestionNumber: state.currentQuestionNumber + 1,

            questions: [
              ...state.questions,
                {
                    question,
                    userAnswer: "",
                    evaluation: null
                }
            ]
        };
  } catch (error) {
      console.error("Generate Question Error:", error);

      throw new Error("Failed to generate interview question");
  }
}

export const evaluateAnswer = async(state) => {
  try {
    const response = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      include_reasoning: false,
      reasoning_effort: "low",
      max_completion_tokens: 500,

      messages: [
        {
          role: "system",
          content: `You are a professional interviewer.

                        Evaluate the candidate's answer.

                        Return valid JSON only in this format:

                        {
                            "score": 0,
                            "feedback": "",
                            "strengths": [],
                            "improvements": []
                        }

                        Rules:
                        1. Score must be between 0 and 10.
                        2. Evaluate technical accuracy.
                        3. Check clarity and relevance.
                        4. Do not invent information.
                        5. Give practical feedback.`
        },
        {
          role: "user",
          content: `
          Interview Type: ${state.interviewType}

          Question:
          ${state.currentQuestion}

          Candidate Answer:
          ${state.userAnswer}`
        }
      ],

      response_format: {
        type: "json_object"
      },
      temperature: 0,
      max_tokens: 500
    });

    const evaluation = JSON.parse(
      response.choices[0].message.content
    );

    const updatedQuestions = [...state.questions];

    const lastQuestionIndex = updatedQuestions.length - 1;

    updatedQuestions[lastQuestionIndex] = {
        ...updatedQuestions[lastQuestionIndex],
        userAnswer: state.userAnswer,
        evaluation
    };

    return {
        evaluation,
        questions: updatedQuestions
    };
  } catch (error) {
     console.error("Evaluate Answer Error:", error);

        throw new Error("Failed to evaluate interview answer");
  }
}

export const generateFollowUp = async (state) => {
    try {
        const response = await groq.chat.completions.create({
            model: "openai/gpt-oss-120b",
            include_reasoning: false,
            reasoning_effort: "low",
            max_completion_tokens: 500,

            messages: [
                {
                    role: "system",
                    content: `
                        You are a professional technical interviewer.

                        Generate exactly one follow-up interview question.

                        Rules:
                        1. Base the question on the previous question and candidate's answer.
                        2. Consider the evaluation feedback.
                        3. Explore the candidate's understanding deeper.
                        4. Follow the interview type and difficulty.
                        5. Do not repeat the previous question.
                        6. Return only one question.
                        7. Never return an empty response.
                    `
                },
                {
                    role: "user",
                    content: `
                        Interview Type: ${state.interviewType}
                        Difficulty: ${state.difficulty}

                        Previous Question:
                        ${state.currentQuestion}

                        Candidate Answer:
                        ${state.userAnswer}

                        Evaluation:
                        ${JSON.stringify(state.evaluation)}

                        Resume Information:
                        ${JSON.stringify(state.structuredData)}
                    `
                }
            ],

            temperature: 0.7,
            max_tokens: 250
        });

        console.log("Follow-up Raw Response:", response.choices[0]);

        const question = response.choices[0].message.content?.trim();

        if (!question) {
            throw new Error("Groq returned an empty follow-up question");
        }

        console.log("Generated Follow-up:", question);

        return {
            currentQuestion: question,

            currentQuestionNumber: state.currentQuestionNumber + 1,

            questions: [
                ...state.questions,
                {
                    question,
                    userAnswer: "",
                    evaluation: null
                }
            ]
        };

    } catch (error) {
        console.error("Generate Follow-up Error:", error);

        throw new Error("Failed to generate follow-up question");
    }
};

export const generateFinalReport = async (state) => {
    try {
        const response = await groq.chat.completions.create({
            model: "openai/gpt-oss-20b",
            include_reasoning: false,
            reasoning_effort: "low",
            max_completion_tokens: 500,

            messages: [
                {
                    role: "system",
                    content: `
                        You are a professional interview evaluator.

                        Analyze the candidate's complete interview performance.

                        Return valid JSON only in this format:

                        {
                            "overallScore": 0,
                            "performance": "",
                            "strengths": [],
                            "weaknesses": [],
                            "improvements": [],
                            "recommendations": []
                        }

                        Rules:
                        1. Overall score must be between 0 and 100.
                        2. Evaluate based only on provided questions and answers.
                        3. Consider individual answer evaluations.
                        4. Do not invent information.
                        5. Give practical recommendations.
                    `
                },
                {
                    role: "user",
                    content: `
                        Interview Type: ${state.interviewType}
                        Difficulty: ${state.difficulty}

                        Interview Questions and Answers:
                        ${JSON.stringify(state.questions)}

                        
                    `
                }
            ],

            response_format: {
                type: "json_object"
            },

            temperature: 0,
            max_tokens: 1000
        });

        const finalReport = JSON.parse(
            response.choices[0].message.content
        );

        return {
            finalReport,
            status: "completed"
        };

    } catch (error) {
        console.error("Final Report Error:", error);

        throw new Error("Failed to generate final interview report");
    }
};


export const routeAfterEvaluation = (state) => {
    if(state.currentQuestionNumber >= state.totalQuestions) {
        return "generateFinalReport"
    }

    if(state.evaluation.score < 5) {
        return "generateFollowUp"
    }

    return "generateQuestions"
}


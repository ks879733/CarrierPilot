import {Annotation} from "@langchain/langgraph"

const interviewState = Annotation.Root({
  action: Annotation(),
  userId: Annotation(),
  resumeId: Annotation(),

  interviewType: Annotation(),
  difficulty: Annotation(),
  totalQuestions: Annotation(),

  structuredData: Annotation(),


  questions: Annotation({
        
        default: () => []
    }),

  userAnswer: Annotation(),

  evaluation: Annotation(),
  currentQuestion: Annotation(),
  currentQuestionNumber: Annotation(),

  status: Annotation(),

  finalReport: Annotation()


});

export default interviewState
import { StateGraph, START, END } from "@langchain/langgraph";

import interviewState from "./interview.state.js";

import {
    generateQuestions,
    evaluateAnswer,
    generateFollowUp,
    generateFinalReport,
    routeAfterEvaluation
} from "./interview.nodes.js";


//decie which node should execute
const routeInterview = (state) => {
    if(state.action === "evaluate") {
        return "evaluateAnswer"
        
    }
    return "generateQuestions"
}
// Create Interview Graph
const interviewGraph = new StateGraph(interviewState)

    // Register Nodes
    .addNode("generateQuestions", generateQuestions)
    .addNode("evaluateAnswer", evaluateAnswer)
    .addNode("generateFollowUp", generateFollowUp)
    .addNode("generateFinalReport", generateFinalReport)

    

    .addConditionalEdges(START, routeInterview, {
        generateQuestions: "generateQuestions",
        evaluateAnswer: "evaluateAnswer"
    })

    .addConditionalEdges("evaluateAnswer", routeAfterEvaluation, {
        generateQuestions: "generateQuestions",
        generateFollowUp: "generateFollowUp",
        generateFinalReport: "generateFinalReport"

    })

    // Initial workflow
    .addEdge("generateQuestions", END)
    .addEdge("generateFollowUp", END)
    .addEdge("generateFinalReport", END)


// Compile Graph
const interviewWorkflow = interviewGraph.compile();

export default interviewWorkflow;
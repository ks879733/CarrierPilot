import { StateGraph, START, END } from "@langchain/langgraph";
import jobFinderState from "./jobFinder.state.js";
import { generateSearchQuery, matchJobs, searchJobOnWeb } from "./jobFinder.nodes.js";



const workFlow = new StateGraph(jobFinderState)

workFlow.addNode("generateSearchQuery", generateSearchQuery);
workFlow.addNode("searchJobOnWeb", searchJobOnWeb);
workFlow.addNode("matchJobs", matchJobs)

workFlow.addEdge(START, "generateSearchQuery")
workFlow.addEdge("generateSearchQuery", "searchJobOnWeb")
workFlow.addEdge("searchJobOnWeb", "matchJobs")
workFlow.addEdge("matchJobs", END)

const jobFinderGraph = workFlow.compile();

export default jobFinderGraph
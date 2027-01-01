import { Annotation } from "@langchain/langgraph"

const jobFinderState = Annotation.Root({
  userId: Annotation(),
  resumeId: Annotation(),

  structuredData: Annotation(),
  resumeContext: Annotation(),

  searchPreferences : Annotation(),

  searchQueries : Annotation({
    default: () =>[]
  }),

  toolResults: Annotation({
    default: () => []
  }),

  jobs: Annotation({
    default: () => []
  }),

  companyInformation: Annotation({
    default: () => []
  }),

  hrContact: Annotation({
    default: () => []
  }),

  status: Annotation(),
  error: Annotation()

})

export default jobFinderState;
import type { LabTopic } from "./contract";

/** What each lab demo really does. Used for suggested questions, for the model's facts and for offline answers. */
export const labTopics: Record<LabTopic, { title: string; facts: string; suggestions: string[] }> = {
  network: {
    title: "Neural network",
    facts:
      "A small feed-forward network (2 inputs, two hidden layers of 5 tanh neurons, 1 sigmoid output, 51 weights and biases) trained in the browser with backpropagation and gradient descent. It learns to separate two classes of points. Line thickness shows the size of a weight and colour shows its sign. It is a teaching model and says nothing about the inside of Gemini or any other large model.",
    suggestions: ["Why does it need hidden layers?", "What does the loss number mean?", "What changes when I press Train?"],
  },
  search: {
    title: "8-puzzle search",
    facts:
      "The board is solved by breadth-first search and by A* with the Manhattan distance. Both return a shortest solution. Breadth-first search opens every board at one depth before going deeper. A* opens boards with the lowest cost so far plus estimated distance left, so it opens far fewer. A board with an odd number of inversions cannot be solved, and that is checked before any search. The original notebook uses breadth-first search in Python; A* was added for this site.",
    suggestions: ["Why does A* open fewer boards?", "Why are some boards impossible?", "When is breadth-first search the better choice?"],
  },
  agents: {
    title: "Vacuum world",
    facts:
      "Two rooms can be dirty. Cleaning scores 10 and moving costs 1. The reflex agent sees only the current room and never stops. The model-based agent remembers what it has seen and stops when both rooms are known to be clean. The random agent picks any action and serves as a baseline.",
    suggestions: ["Why does the reflex agent keep losing points?", "What does a model-based agent remember?"],
  },
  request: {
    title: "Request journey",
    facts:
      "A simulation of one question sent to an AI feature: browser, API route, validation, authentication and rate limit, database, language model, response. Each check can stop the request with its own HTTP status: 400 for bad input, 401 for no valid session, 413 for too large, 429 for too many requests. If the database does not answer, the request ends with 503, because the model would have to guess without facts. If the model is slow or not configured, the route answers with a simpler fallback built from the database rows. All timings are made-up examples.",
    suggestions: ["Why check input on the server too?", "What is the difference between 401 and 403?", "Why add a fallback for the model?"],
  },
  builder: {
    title: "Architecture builder",
    facts:
      "Visitors connect seven parts: client, frontend, backend API, auth, database, retrieval and model. Rules review the design: for example, a browser connected straight to a model exposes the API key, and retrieval needs a data source to search. The rules cover common mistakes and are a teaching aid, not a security review.",
    suggestions: ["Why must the model sit behind a backend?", "What does retrieval add?", "Do I need auth for a public chatbot?"],
  },
};

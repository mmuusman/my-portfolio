"use client";

import { useState } from "react";
import { AskPanel } from "@/components/ai/ask-panel";
import { AlgorithmLab, type AlgorithmTab } from "@/components/lab/algorithm-lab";
import { labTopics } from "@/lib/ai/lab-topics";

const TOPIC = { puzzle: "search", vacuum: "agents" } as const;

/** The algorithm demos with a question panel that follows whichever one is open. */
export function AlgorithmSection() {
  const [tab, setTab] = useState<AlgorithmTab>("puzzle");
  const topic = TOPIC[tab];
  return (
    <div className="space-y-12">
      <AlgorithmLab onTab={setTab} />
      <LabQuestions key={topic} topic={topic} />
    </div>
  );
}

export function LabQuestions({ topic }: { topic: keyof typeof labTopics }) {
  return <AskPanel context={{ kind: "lab", topic }} title="Ask the engineer" label={`Ask the engineer: ${labTopics[topic].title}`} intro="An AI explains this demo in plain language. The demo itself runs without it." suggestions={labTopics[topic].suggestions} />;
}

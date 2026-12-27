import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { AlgorithmSection, LabQuestions } from "@/components/lab/algorithm-section";
import { BuilderLab } from "@/components/lab/builder-lab";
import { NetworkLab } from "@/components/lab/network-lab";
import { RequestLab } from "@/components/lab/request-lab";
import { PageHeader, pageShell } from "@/components/site/page-header";
import { SectionHeading } from "@/components/ui/section-heading";
import { pageMetadata } from "@/lib/metadata";

const description = "Working demos that run in your browser: train a neural network, watch two search algorithms solve a puzzle, follow an API request, and design an AI application.";
export const metadata: Metadata = pageMetadata({ title: "Engineering lab", description, path: "/lab" });

function Experiment({ id, title, intro, children }: { id: string; title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mt-24 border-t border-line pt-16 sm:mt-32 sm:pt-20">
      <SectionHeading id={`${id}-title`} title={title}>
        {intro}
      </SectionHeading>
      <div className="mt-10 space-y-12">{children}</div>
    </section>
  );
}

export default function LabPage() {
  return (
    <main id="main" className={pageShell}>
      <PageHeader title="Engineering lab">Ideas are easier to trust when you can poke at them. Everything here runs in your browser, with no account and no paid service.</PageHeader>
      <nav aria-label="Experiments" className="mt-10 flex flex-wrap gap-2">
        {[
          ["network", "Neural network"],
          ["algorithms", "Search and agents"],
          ["request", "Request journey"],
          ["builder", "Architecture builder"],
        ].map(([id, label]) => (
          <a key={id} href={`#${id}`} className="choice">
            {label}
          </a>
        ))}
      </nav>

      <Experiment id="network" title="Teach a small network" intro="Two inputs, two hidden layers, one answer. Press train and watch backpropagation change the weights until the map fits the pattern. It is a teaching model, not a view inside Gemini.">
        <NetworkLab />
        <LabQuestions topic="network" />
      </Experiment>

      <Experiment
        id="algorithms"
        title="Search and agents"
        intro={
          <>
            Interactive versions of my{" "}
            <Link href="/projects/ai-labs-python" className="link">
              university lab notebooks
            </Link>
            . Breadth-first search and the agents come from the coursework. A* was added here to compare against.
          </>
        }
      >
        <AlgorithmSection />
      </Experiment>

      <Experiment id="request" title="The journey of a request" intro="One question to an AI feature passes through a surprising number of checks. Break any part of the system and see what the visitor gets back.">
        <RequestLab />
        <LabQuestions topic="request" />
      </Experiment>

      <Experiment id="builder" title="Design an AI application" intro="Connect the parts yourself. The design is reviewed as you work, starting with the mistakes that leak keys or data.">
        <BuilderLab />
        <LabQuestions topic="builder" />
      </Experiment>
    </main>
  );
}

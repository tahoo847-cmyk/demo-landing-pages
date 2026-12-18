import { pageMetadata } from "@/app/site-metadata";
import InnerPage from "@/components/inner/InnerPage";
import { InnerHero, VisualSection, Capabilities, SplitList, Related, Inquiry } from "@/components/inner/sections";
import Stepper from "@/components/inner/visuals/Stepper";

export const metadata = pageMetadata(
  "/rag-chatbots",
  "RAG Bots & AI Chatbots | ZenG USA",
  "Chatbots that answer from your own documents and show their sources: chunking, tokenization, embedding and retrieval done properly, tested on real questions."
);

export default function Page() {
  return (
    <InnerPage>
      <InnerHero
        eyebrow="AI solutions"
        meta="02 / RAG bots & chatbots"
        title={["Answers from", "your own", "documents."]}
        lead="A chatbot that reads your documents, answers in plain language and shows where each answer came from."
        cta="Plan Your Bot"
        media={{ photo: "tower" }}
      />
      <VisualSection
        label="How it finds the answer"
        meta="Retrieval-augmented generation"
        title={["Look it up first,", "then answer."]}
        lead="RAG means retrieval-augmented generation. Follow one page of a site handbook through all five steps."
      >
        <Stepper
          kind="rag"
          caption="Example handbook · illustrative"
          steps={[
            { t: "Chunking", d: "Long documents are split into short parts that each hold one idea." },
            { t: "Tokenization", d: "Each part is broken into tokens a model can read." },
            { t: "Embedding", d: "Each part becomes a row of numbers that captures its meaning." },
            { t: "Retrieval", d: "The parts closest in meaning to the question are found." },
            { t: "Answer", d: "The reply is written in plain language, with its source." },
          ]}
        />
      </VisualSection>
      <Capabilities
        layout="ledger"
        label="Bots we build"
        meta="Three common builds"
        title={["Bots", "we build."]}
        groups={[
          { name: "Website chatbot", items: ["Answers day and night", "Collects leads", "Hands over to your team"] },
          { name: "Staff assistant", items: ["HR, IT and policy questions", "Site and safety procedures", "Respects who can see what"] },
          { name: "Support bot", items: ["Finds the fix in past tickets", "Drafts the reply", "Logs the result"] },
        ]}
      />
      <SplitList
        label="Trust"
        meta="Built to be checked"
        title={["Built to", "be trusted."]}
        lead="It answers from what you already know: PDFs, manuals, policies, help pages, tickets and shared drives, updated when your files change."
        points={["Shows its sources", "Says so when it does not know", "Tested on your real questions", "Runs in your cloud or on your own servers"]}
        media={{ photo: "lab" }}
      />
      <Related hrefs={["/ai-agents-llms", "/mvp-development", "/ai-data-analytics"]} title={["Next step", "after a bot."]} />
      <Inquiry title={["Documents people", "keep asking about?"]} lead="Send us ten real questions. We will show you how a bot would handle them." cta="Plan Your Bot" />
    </InnerPage>
  );
}

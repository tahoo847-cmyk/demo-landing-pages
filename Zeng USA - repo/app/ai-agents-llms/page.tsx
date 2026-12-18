import { pageMetadata } from "@/app/site-metadata";
import InnerPage from "@/components/inner/InnerPage";
import { InnerHero, VisualSection, Capabilities, SplitList, Related, Inquiry, Statement } from "@/components/inner/sections";
import Stepper from "@/components/inner/visuals/Stepper";

export const metadata = pageMetadata(
  "/ai-agents-llms",
  "AI Agents & LLM Development | ZenG USA",
  "AI agents and LLM applications that read, decide and act inside your tools, with clear limits, human approval for key actions and a full log of every step."
);

export default function Page() {
  return (
    <InnerPage>
      <InnerHero
        variant="band"
        eyebrow="AI solutions"
        meta="03 / AI agents & LLMs"
        title={["Work done,", "with approval."]}
        lead="A chatbot answers. An agent also does the work, inside limits you set and with a person signing off on anything that matters."
        cta="Discuss an Agent"
        media={{ photo: "vFans" }}
      />
      <VisualSection label="What an agent does" meta="Five steps · a person in the middle" title={["Five steps,", "one approval."]}>
        <Stepper
          kind="agent"
          caption="Example workflow · illustrative"
          steps={[
            { t: "Read the request", d: "A ticket, email, form or chat message comes in." },
            { t: "Find the facts", d: "The agent searches approved documents and systems." },
            { t: "Plan the steps", d: "It picks from a short list of tools you allow." },
            { t: "Ask for approval", d: "A person signs off on anything that matters." },
            { t: "Act and log", d: "The task is completed and every step is recorded." },
          ]}
        />
      </VisualSection>
      <Capabilities
        label="Work agents can take on"
        meta="Tickets · paperwork · reports"
        title={["Work agents", "can take on."]}
        groups={[
          { name: "Tickets", items: ["Sort and assign", "Ask for missing details", "Close with notes"] },
          { name: "Paperwork", items: ["Read orders and invoices", "Fill in forms", "Flag what does not match"] },
          { name: "Reports", items: ["Collect the numbers", "Write the first draft", "Send it on schedule"] },
        ]}
      />
      <SplitList
        label="LLM applications"
        meta="Start to finish"
        title={["LLM applications,", "start to finish."]}
        points={["Model choice, hosted or private", "Prompts and tool connections", "Links to your CRM, email and databases", "Accuracy tests before launch", "Cost and usage tracking"]}
        media={{ photo: "board" }}
        reverse
      />
      <Statement text="Only the tools you approve. Human sign-off for key actions. A full log of every step. An off switch for each agent." sub="Control stays with you." />
      <Related hrefs={["/rag-chatbots", "/mvp-development", "/cyber-security"]} title={["Goes well", "with."]} />
      <Inquiry title={["Which task would", "you hand over first?"]} lead="We will help you pick a safe, measurable one to start with." cta="Discuss an Agent" />
    </InnerPage>
  );
}

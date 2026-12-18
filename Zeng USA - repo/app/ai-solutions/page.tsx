import { pageMetadata } from "@/app/site-metadata";
import InnerPage from "@/components/inner/InnerPage";
import { InnerHero, VisualSection, Process, SplitList, Related, Inquiry, Capabilities } from "@/components/inner/sections";
import { IntelMap } from "@/components/inner/visuals/Diagrams";

export const metadata = pageMetadata(
  "/ai-solutions",
  "Artificial Intelligence Solutions | ZenG USA",
  "Practical AI that saves time on real work: assistants, agents, document search and automation, built on your own data and the right infrastructure."
);

export default function Page() {
  return (
    <InnerPage>
      <InnerHero
        eyebrow="AI solutions"
        meta="01 / Artificial intelligence"
        title={["Artificial", "intelligence,", "made practical."]}
        lead="We build AI that saves time on real work: answering, searching, checking and reporting. From a team that also builds the infrastructure it runs on."
        cta="Book an AI Call"
        media={{ photo: "robot" }}
      />
      <Capabilities
        label="What we build"
        meta="Three ways in"
        title={["What we", "build."]}
        groups={[
          { name: "RAG bots and chatbots", items: ["Answers from your documents", "Sources shown with every answer"] },
          { name: "AI agents and LLMs", items: ["Work done inside limits you set", "Human approval for key actions"] },
          { name: "MVP development", items: ["Idea to working product", "Real users, real feedback"] },
        ]}
      />
      <VisualSection label="Good first projects" meta="Pick a domain" title={["Good first", "projects."]} lead="The best starting points are tasks that are slow, repeated and well documented.">
        <IntelMap />
      </VisualSection>
      <SplitList
        label="People, humanoids and drones"
        meta="Ready for what comes next"
        title={["Humans lead.", "Machines help."]}
        lead="Robots are starting to help in data halls. We prepare the work so they can, with a person in charge throughout."
        points={["Digital rack elevations", "Step-by-step procedures", "Drone and camera images for rack checks", "Machine-readable labels and test records", "A person in charge, always"]}
        media={{ photo: "vFans" }}
        reverse
      />
      <Process
        label="How we start"
        meta="Four steps"
        title={["Start small.", "Measure it."]}
        steps={[
          { t: "Pick one process", d: "Choose work that is slow and repeated." },
          { t: "Check the data", d: "See what exists and who may use it." },
          { t: "Build a pilot", d: "Small, real and measured against today." },
          { t: "Decide", d: "Scale it, change it or stop." },
        ]}
      />
      <Related hrefs={["/ai-data-analytics", "/cyber-security", "/gpu-server-installation"]} title={["What AI needs", "underneath."]} label="Foundations" />
      <Inquiry title={["What takes your", "team too long?"]} lead="Tell us the task. We will tell you honestly whether AI can help." cta="Book an AI Call" />
    </InnerPage>
  );
}

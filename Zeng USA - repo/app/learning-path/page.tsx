import { pageMetadata } from "@/app/site-metadata";
import InnerPage from "@/components/inner/InnerPage";
import { InnerHero, VisualSection, Process, Capabilities, Related, Inquiry } from "@/components/inner/sections";
import { LevelMatrix } from "@/components/inner/visuals/Diagrams";

export const metadata = pageMetadata(
  "/learning-path",
  "Learning Path: Data Center & AI Careers | ZenG USA",
  "Two practical tracks: data center technician from Level I to Level III, and applied AI from language models to RAG, agents and MVPs."
);

export default function Page() {
  return (
    <InnerPage>
      <InnerHero
        variant="band"
        eyebrow="Company / Learning"
        meta="Learning path"
        title={["Learn the work.", "Grow in it."]}
        lead="Two practical tracks: one for the data hall, one for applied AI. Both are built around real tools and real work."
        cta="Ask About Training"
      />
      <VisualSection label="Track 1" meta="Data center technician" title={["Start with your hands.", "Finish leading the hall."]}>
        <LevelMatrix
          sets={[
            {
              discipline: "Technician track",
              levels: [
                ["Safety, PPE and ESD", "Racks, rails and labels", "Cat6A and fiber handling", "Reading elevations and port maps"],
                ["Connector inspection", "OLTS and OTDR testing", "GPU servers and optics", "Working in live halls"],
                ["Planning and procedures", "Quality audits", "Running several crews", "Customer acceptance"],
              ],
            },
          ]}
        />
      </VisualSection>
      <Process
        variant="stack"
        label="Track 2"
        meta="Applied AI"
        title={["Each stage ends with", "something you built."]}
        steps={[
          { t: "Basics", d: "Python, APIs and handling data." },
          { t: "Language models", d: "Prompts, tokens, limits and cost." },
          { t: "RAG", d: "Chunking, embedding, retrieval and sources." },
          { t: "Agents", d: "Tools, approvals and logs." },
          { t: "MVP", d: "Plan, build and launch a small product." },
        ]}
      />
      <Capabilities
        label="How you learn"
        meta="Hands-on · mentored"
        title={["How you", "learn."]}
        groups={[
          { name: "Hands-on", items: ["Real racks, tools and testers", "Real documents and data", "Work you can show"] },
          { name: "With a mentor", items: ["People who do the job", "Feedback on your work", "Help choosing a path"] },
          { name: "For companies too", items: ["Train new hires", "Upskill current teams", "Content set to your sites"] },
        ]}
      />
      <Related hrefs={["/job-roles", "/certified-crews", "/ai-solutions"]} title={["Where it", "leads."]} label="Next steps" />
      <Inquiry title={["Ready to", "start?"]} lead="Tell us your experience and the track you want, and we will suggest where to begin." cta="Ask About Training" />
    </InnerPage>
  );
}

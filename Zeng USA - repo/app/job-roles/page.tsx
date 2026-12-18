import { pageMetadata } from "@/app/site-metadata";
import InnerPage from "@/components/inner/InnerPage";
import { InnerHero, VisualSection, Process, Inquiry, Related } from "@/components/inner/sections";
import { RoleBoard, type Role } from "@/components/inner/visuals/Diagrams";
import { CONTACT_INFO } from "@/lib/site-map";

const RESUME = `mailto:${CONTACT_INFO.email}?subject=${encodeURIComponent("Application: ")}`;

export const metadata = pageMetadata(
  "/job-roles",
  "Careers & Job Roles | ZenG USA",
  "Rack, cabling, fiber and server technician roles, field leadership, project management and applied AI roles at ZenG."
);

const ROLES: Role[] = [
  { title: "Rack and stack technician", level: "Level I and up", area: "Data center", duties: ["Mount servers to drawings", "Connect A/B power", "Tag and record assets", "Safe lifting"] },
  { title: "Structured cabling technician", level: "Level I and up", area: "Data center", duties: ["Pull and dress Cat6A", "Terminate panels", "Label both ends", "Follow port maps"] },
  { title: "Fiber technician", level: "Level II", area: "Data center", duties: ["Inspect and clean", "Test with OLTS and OTDR", "Find and fix faults", "Save results"] },
  { title: "GPU and server installer", level: "Level II", area: "Data center", duties: ["Install GPU servers", "Fit optics", "Update firmware", "Run burn-in"] },
  { title: "Logistics and material handler", level: "Level I and up", area: "Data center", duties: ["Receive and inspect", "Scan and stage", "Move racks", "Keep the floor clear"] },
  { title: "Field lead", level: "Level III", area: "Data center", duties: ["Run the crew", "Own quality and safety", "Report daily", "Close the punch list"] },
  { title: "Project manager", level: "Data center delivery", area: "Data center", duties: ["Schedule and budget", "Risks and changes", "Client reporting", "Handover"] },
  { title: "AI engineer", level: "RAG, agents, LLM apps", area: "AI and software", duties: ["Build retrieval pipelines", "Connect tools and APIs", "Test accuracy", "Control cost"] },
  { title: "Data engineer", level: "Pipelines and platforms", area: "AI and software", duties: ["Connect sources", "Clean data", "Build tables", "Keep it running"] },
  { title: "Full-stack developer", level: "MVPs and portals", area: "AI and software", duties: ["Web and mobile apps", "APIs", "Sign-in and roles", "Launch and support"] },
  { title: "AI product manager", level: "Idea to launch", area: "AI and software", duties: ["Define the user and goal", "Cut scope", "Run feedback", "Plan the next step"] },
];

export default function Page() {
  return (
    <InnerPage>
      <InnerHero
        variant="band"
        eyebrow="Company / Careers"
        meta="Careers & job roles"
        title={["The people we", "look for."]}
        lead="Roles in the data hall and in applied AI. If the work interests you, we want to hear from you."
        cta="Send Your Resume"
        ctaHref={RESUME}
      />
      <VisualSection label="Roles we recruit for" meta={`${ROLES.length} roles · two practices`} title={["Data center", "and AI roles."]} lead="Filter by practice and open a role to see what the work involves.">
        <RoleBoard roles={ROLES} />
      </VisualSection>
      <Process
        label="How hiring works"
        meta="Four steps"
        title={["How hiring", "works."]}
        steps={[
          { t: "Send your resume", d: "Tell us the role and location you are interested in." },
          { t: "Talk", d: "A short call about your work so far." },
          { t: "Show", d: "A practical skill check, matched to the role." },
          { t: "Start", d: "Site induction and a mentor from day one." },
        ]}
      />
      <Related hrefs={["/learning-path", "/certified-crews", "/how-we-work"]} title={["Grow with", "ZenG."]} label="Explore" />
      <Inquiry title={["Interested?"]} lead="Email your resume and the role you want. We read every application." cta="Send Your Resume" ctaHref={RESUME} />
    </InnerPage>
  );
}

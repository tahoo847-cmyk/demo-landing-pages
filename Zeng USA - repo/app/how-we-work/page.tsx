import { pageMetadata } from "@/app/site-metadata";
import InnerPage from "@/components/inner/InnerPage";
import { InnerHero, VisualSection, Capabilities, SplitList, Related, Inquiry } from "@/components/inner/sections";
import Stepper from "@/components/inner/visuals/Stepper";

export const metadata = pageMetadata(
  "/how-we-work",
  "How We Work | ZenG USA Delivery Process",
  "Seven delivery steps from site survey to sign-off, two quality gates, five engagement models, clear reporting and site safety rules."
);

export default function Page() {
  return (
    <InnerPage>
      <InnerHero
        variant="band"
        eyebrow="Company"
        meta="How we work"
        title={["The same seven", "steps, every job."]}
        lead="One delivery method on every project, with two points where nothing moves until it is right."
        media={{ photo: "cooling" }}
      />
      <VisualSection label="From survey to sign-off" meta="Seven steps · two gates" title={["Two gates protect", "the schedule."]} lead="Gate one confirms the site is ready before we mobilize. Gate two confirms the work is proven before we leave.">
        <Stepper
          kind="gates"
          steps={[
            { t: "Discover", d: "Scope and volumes agreed." },
            { t: "Assess", d: "Site readiness checked." },
            { t: "Design", d: "Parts, layout and procedure set." },
            { t: "Mobilize", d: "People, tools and access in place. Gate one follows." },
            { t: "Deploy", d: "Install and connect to the procedure." },
            { t: "Validate", d: "Test and fix. Gate two follows." },
            { t: "Hand over", d: "As-builts, records and training." },
          ]}
        />
      </VisualSection>
      <Capabilities
        layout="ledger"
        label="Engagement models"
        meta="Five ways to work with us"
        title={["Five ways to", "engage us."]}
        groups={[
          { name: "Fixed scope", items: ["Best for a defined project", "Set deliverables", "Set milestones", "Clear acceptance"] },
          { name: "Unit rate", items: ["Best for volume", "Per rack", "Per server", "Per cable run or site"] },
          { name: "Time and materials", items: ["Best when scope may change", "Role-based rates", "Approved timesheets", "Change control"] },
          { name: "Dedicated team", items: ["Best for long programs", "Named people", "Your standards", "Your schedule"] },
          { name: "Managed service", items: ["Best after go-live", "Agreed coverage", "SLA", "Regular reports"] },
        ]}
      />
      <Capabilities
        label="Reporting and safety"
        meta="What you see, how we work"
        title={["What we report.", "How we stay safe."]}
        groups={[
          { name: "What we report", items: ["Planned against actual progress", "Racks and devices completed", "Defects and rework", "Tickets and response times", "Safety observations"] },
          { name: "Safety and site rules", items: ["Site induction for everyone", "PPE and ESD control", "Safe lifting", "Approved change windows", "Anyone can stop the work"] },
        ]}
      />
      <SplitList
        label="Start with a pilot"
        meta="Low risk"
        title={["Start with", "a pilot."]}
        lead="One work package, checked by both teams. Then decide how to continue."
        points={["Small, real scope", "Shared acceptance criteria", "Same reporting as a full program", "A clear go or no-go at the end"]}
        media={{ photo: "floor" }}
        reverse
      />
      <Related hrefs={["/data-center-deployment", "/certified-crews", "/remote-hands-support"]} title={["Where the method", "shows up."]} label="Services" />
      <Inquiry title={["Start with", "a pilot."]} lead="Pick one work package. We will scope it, deliver it and report it the same way we would a full program." />
    </InnerPage>
  );
}

import { pageMetadata } from "@/app/site-metadata";
import InnerPage from "@/components/inner/InnerPage";
import { InnerHero, VisualSection, Capabilities, Statement, Related, Inquiry } from "@/components/inner/sections";
import Stepper from "@/components/inner/visuals/Stepper";

export const metadata = pageMetadata(
  "/mvp-development",
  "AI MVP Development | ZenG USA",
  "Turn one clear idea into a working product real users can test: scope, prototype, build and launch, with code and accounts in your name."
);

export default function Page() {
  return (
    <InnerPage>
      <InnerHero
        eyebrow="AI solutions"
        meta="04 / MVP development"
        title={["From idea", "to working", "product."]}
        lead="An MVP is the smallest version real people can use. Build that first, learn from it, then invest."
        cta="Share Your Idea"
        media={{ photo: "vMotherboard" }}
      />
      <VisualSection label="Four stages" meta="Scope to launch" title={["Four stages.", "One clear goal."]}>
        <Stepper
          kind="mvp"
          caption="Illustrative product stages"
          steps={[
            { t: "Scope", d: "One user, one problem, one goal." },
            { t: "Prototype", d: "Click through it before any code is written." },
            { t: "Build", d: "A short list of features, done well." },
            { t: "Launch", d: "Real users, real feedback and a plan for what comes next." },
          ]}
        />
      </VisualSection>
      <Capabilities
        label="What you get"
        meta="Product · ownership · proof"
        title={["What you", "get."]}
        groups={[
          { name: "A working product", items: ["Web or mobile app", "AI features where they help", "Sign-in and admin page"] },
          { name: "Everything to own it", items: ["Source code", "Setup notes", "Accounts in your name"] },
          { name: "Proof", items: ["Usage numbers", "User feedback", "A costed next phase"] },
        ]}
      />
      <Statement text="AI assistants and chatbots, field and inspection apps, dashboards and customer portals, asset and rack tracking, internal tools that replace spreadsheets." sub="MVPs that suit us best." />
      <Related hrefs={["/rag-chatbots", "/ai-agents-llms", "/ai-data-analytics"]} title={["Often part", "of an MVP."]} />
      <Inquiry title={["Have an idea", "on paper?"]} lead="One page is enough to start. We will come back with a scope and a first plan." cta="Share Your Idea" />
    </InnerPage>
  );
}

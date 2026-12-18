import { pageMetadata } from "@/app/site-metadata";
import InnerPage from "@/components/inner/InnerPage";
import { InnerHero, Capabilities, VisualSection, SplitList, Related, Inquiry } from "@/components/inner/sections";
import Stepper from "@/components/inner/visuals/Stepper";

export const metadata = pageMetadata(
  "/gpu-server-installation",
  "GPU Server Installation Services | ZenG USA",
  "GPU servers, storage, switches and optics installed, configured and burned in by one team, from rails and power to firmware, drivers and health logs."
);

export default function Page() {
  return (
    <InnerPage>
      <InnerHero
        eyebrow="Data center services / Deploy"
        meta="03 / GPU & server installation"
        title={["GPU and server", "installation."]}
        lead="We install the hardware and the base software, then run the system hard before your team takes it over."
        media={{ photo: "chip" }}
        facts={[
          { k: "HGX / DGX class", v: "GPU systems" },
          { k: "400G / 800G", v: "Optics and switches" },
          { k: "60 kW+", v: "Dense racks, planned with facilities" },
          { k: "Burn-in", v: "Before handover" },
        ]}
      />
      <VisualSection
        dark
        label="Installation sequence"
        meta="Hardware, then software"
        title={["Hardware and software,", "in one visit."]}
        lead="One team handles the physical install and the base configuration, so there is no gap between racked and ready."
      >
        <Stepper
          dark
          kind="gpu"
          caption="Rendered server illustration"
          steps={[
            { t: "Receive and inspect", d: "Serials matched, rails and weight checked before mounting." },
            { t: "Mount", d: "Two-person lifts with a server lift, mounted to the elevation." },
            { t: "Optics and power", d: "Connectors inspected before every optic, A/B cords connected." },
            { t: "Firmware and BIOS", d: "Firmware updated, BIOS and BMC settings applied." },
            { t: "Operating system", d: "OS image, drivers and toolkits installed, remote access set up." },
            { t: "Burn-in", d: "The system runs under load and health logs are captured." },
          ]}
        />
      </VisualSection>
      <Capabilities
        layout="ledger"
        label="Systems we install"
        meta="Compute · network · storage · management"
        title={["Systems", "we install."]}
        groups={[
          { name: "Compute", items: ["GPU servers", "CPU servers", "Edge servers"] },
          { name: "Network", items: ["Leaf and spine switches", "Routers", "Management switches"] },
          { name: "Storage", items: ["SAN", "NAS", "Backup"] },
          { name: "Management", items: ["iDRAC", "iLO", "BMC", "Console access"] },
        ]}
      />
      <SplitList
        label="Handling"
        meta="Heavy, costly hardware"
        title={["Built for heavy,", "costly hardware."]}
        lead="GPU systems need more care than standard servers. Our process reflects that."
        points={["Two-person lifts with a server lift", "Rail and weight checks before mounting", "Connector inspection before every optic", "Faulty units reported to the maker the same day"]}
        media={{ photo: "vMotherboard" }}
        reverse
      />
      <Related hrefs={["/rack-and-stack", "/fiber-optic-cabling", "/testing-certification"]} />
      <Inquiry title={["Cluster on", "the way?"]} lead="Tell us the model, quantity and arrival date. We will plan the install around it." />
    </InnerPage>
  );
}

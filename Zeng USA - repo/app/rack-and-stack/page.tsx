import { pageMetadata } from "@/app/site-metadata";
import InnerPage from "@/components/inner/InnerPage";
import { InnerHero, Capabilities, VisualSection, SplitList, Related, Inquiry } from "@/components/inner/sections";
import Stepper from "@/components/inner/visuals/Stepper";

export const metadata = pageMetadata(
  "/rack-and-stack",
  "Rack and Stack Services | ZenG USA",
  "Rack and stack built to the elevation drawing: receive, mount, connect A/B power and network, validate and hand over with photos and an asset register."
);

export default function Page() {
  return (
    <InnerPage>
      <InnerHero
        eyebrow="Data center services / Deploy"
        meta="02 / Rack & stack"
        title={["Rack and stack,", "built to the", "drawing."]}
        lead="Racks set, servers mounted, both power feeds connected and every device labeled, exactly as the elevation says."
        media={{ photo: "rack" }}
        facts={[
          { k: "Per rack", v: "Simple unit pricing available" },
          { k: "A/B power", v: "Both feeds connected and checked" },
          { k: "Labels", v: "Devices, cords and ports" },
          { k: "Photos", v: "Front and rear of every rack" },
        ]}
      />
      <VisualSection label="The method" meta="Six steps · every rack" title={["Six steps", "for every rack."]} lead="The same sequence on rack one and rack five hundred, so quality does not drift as the count grows.">
        <Stepper
          kind="rack"
          steps={[
            { t: "Pre-check", d: "Parts list, access, U positions, power map and port map confirmed." },
            { t: "Receive", d: "Shipment inspected, serials recorded and asset tags applied." },
            { t: "Mount", d: "Rails and shelves fitted, units lifted safely to the maker's instructions." },
            { t: "Connect", d: "A/B power, copper, fiber and management ports connected." },
            { t: "Validate", d: "Power-on, link status, hardware health and labels checked." },
            { t: "Hand over", d: "Rack elevation, asset register, photos and sign-off." },
          ]}
        />
      </VisualSection>
      <Capabilities
        label="What is included"
        meta="Racks · equipment · records"
        title={["What is", "included."]}
        groups={[
          { name: "Racks", items: ["Unpack, place and level", "Join and ground", "PDUs, shelves and blanking panels"] },
          { name: "Equipment", items: ["Servers and storage", "Switches and routers", "Appliances and consoles"] },
          { name: "Records", items: ["Rack elevation", "Asset register with serials", "Photos and sign-off sheet"] },
        ]}
      />
      <SplitList
        label="Safety"
        meta="People and hardware"
        title={["Safe for people", "and hardware."]}
        points={["Server lifts for heavy units", "Torque tools and the correct rails", "ESD control and PPE", "Stop-work authority for every technician"]}
        media={{ photo: "aisle" }}
      />
      <Related hrefs={["/gpu-server-installation", "/logistics-material-handling", "/structured-cabling"]} />
      <Inquiry title={["How many", "racks?"]} lead="Send the elevation or the parts list and we will price it per rack." />
    </InnerPage>
  );
}

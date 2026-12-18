import { pageMetadata } from "@/app/site-metadata";
import InnerPage from "@/components/inner/InnerPage";
import { InnerHero, Capabilities, VisualSection, Process, Related, Inquiry } from "@/components/inner/sections";
import Stepper from "@/components/inner/visuals/Stepper";

export const metadata = pageMetadata(
  "/telecom-private-networks",
  "Telecom, LAN & Private Network Services | ZenG USA",
  "Field teams that install and connect telecom equipment, local area networks, private 5G and edge sites, from the carrier handoff to the last access point."
);

export default function Page() {
  return (
    <InnerPage>
      <InnerHero
        eyebrow="Data center services / Connect"
        meta="07 / Telecom, LAN & private networks"
        title={["Telecom, LAN", "and private", "networks."]}
        lead="Field teams that install and connect network equipment, from the carrier handoff to the last access point on the floor."
        media={{ photo: "vCables" }}
      />
      <VisualSection label="One site, three networks" meta="Choose a network" title={["One site.", "Three networks."]}>
        <Stepper
          kind="telecom"
          steps={[
            { t: "Local area network", d: "Switches, Wi-Fi access points and user ports across floors and buildings." },
            { t: "Private network", d: "Private 5G radios and edge compute for a campus, plant or yard." },
            { t: "Telecom connection", d: "Carrier fiber, routers and cross-connects into your site." },
          ]}
        />
      </VisualSection>
      <Capabilities
        label="What we install"
        meta="LAN · private · telecom"
        title={["What we", "install."]}
        groups={[
          { name: "Local area network", items: ["Switches and routers", "Wi-Fi access points", "Desk, camera and door ports"] },
          { name: "Private networks", items: ["Private 5G radios", "Edge compute racks", "Plant, yard and campus links"] },
          { name: "Telecom sites", items: ["Equipment room racks", "Fiber and cross-connects", "Optics and management links"] },
        ]}
      />
      <Process
        label="Field work"
        meta="Planned visits"
        title={["Field work you", "can plan around."]}
        steps={[
          { t: "Survey", d: "Site survey and readiness check before any equipment ships." },
          { t: "Book", d: "Access booked in advance with site contacts." },
          { t: "Stage", d: "Equipment staged and preconfigured off site." },
          { t: "Verify", d: "Link status checked before the crew leaves." },
          { t: "Hand off", d: "Monitoring and records handed to your team." },
        ]}
      />
      <Related hrefs={["/structured-cabling", "/fiber-optic-cabling", "/remote-hands-support"]} />
      <Inquiry title={["One site", "or many?"]} lead="Send the site list and we will plan the visits, crews and equipment staging." />
    </InnerPage>
  );
}

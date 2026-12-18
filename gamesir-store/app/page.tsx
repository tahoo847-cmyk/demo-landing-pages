import Hero from "@/components/home/Hero";
import FeaturedGrid from "@/components/home/FeaturedGrid";
import { MediaReviews, GamersSay, Tech, Ambassadors, Unboxing, JustInGame } from "@/components/home/Sections";

// Section order mirrors the reference homepage.
export default function Home() {
  return (<><Hero /><FeaturedGrid /><MediaReviews /><GamersSay /><Tech /><Ambassadors /><Unboxing /><JustInGame /></>);
}

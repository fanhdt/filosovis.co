import Hero from "../components/sections/Hero";
import SelectedWorks from "../components/sections/SelectedWorks";
import ServicesSection from "../components/sections/Services";
import Positioning from "../components/sections/Positioning";
import Clients from "../components/sections/Clients";
import FAQ from "../components/sections/FAQ";
import AICampaignCTA from "../components/sections/AICampaignCTA";

function Home() {
  return (
    <div>
      <Hero />
      <ServicesSection />
      <SelectedWorks />
      <Positioning />
      <Clients />
      <FAQ />
      <AICampaignCTA />
    </div>
  );
}

export default Home;

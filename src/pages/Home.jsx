import Hero from "../components/sections/Hero";
import SelectedWorks from "../components/sections/SelectedWorks";
import ServicesSection from "../components/sections/Services";
import Positioning from "../components/sections/Positioning";
import Clients from "../components/sections/Clients";

function Home() {
  return (
    <div>
      <Hero />
      <ServicesSection />
      <SelectedWorks />
      <Positioning />
      <Clients />
    </div>
  );
}

export default Home;

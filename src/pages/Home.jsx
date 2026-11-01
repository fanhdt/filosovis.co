import Hero from "../components/sections/Hero";
import SelectedWorks from "../components/sections/SelectedWorks";
import ServicesSection from "../components/sections/Services";
import Positioning from "../components/sections/Positioning";
import Clients from "../components/sections/Clients";
import Contact from "../components/sections/Contact";

function Home() {
  return (
    <>
      <Hero />
      <SelectedWorks />
      <ServicesSection />
      <Positioning />
      <Clients />
      <Contact />
    </>
  );
}

export default Home;

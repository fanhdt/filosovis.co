import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router";
import useLenis from "./hooks/useLenis";
import Layout from "./components/layout/Layout";
import Home from "./pages/Home";
import About from "./pages/About";
import Works from "./pages/Works";
import Services from "./pages/Services";
import ProjectDetail from "./pages/ProjectDetail";

const AiCampaignBuilder = lazy(() => import("./pages/AiCampaignBuilder"));

function App() {
  useLenis();

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/works" element={<Works />} />
        <Route path="/services" element={<Services />} />
        <Route path="/works/:slug" element={<ProjectDetail />} />
        <Route
          path="/ai-campaign-builder"
          element={
            <Suspense fallback={<div className="p-8 text-center text-secondary" role="status">Memuat AI Campaign Builder...</div>}>
              <AiCampaignBuilder />
            </Suspense>
          }
        />
      </Route>
    </Routes>
  );
}

export default App;

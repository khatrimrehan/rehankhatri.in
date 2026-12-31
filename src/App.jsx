import NotFound from "./pages/NotFound";
import InkCursor from "./components/cursor/InkCursor";
import { useState, useCallback } from "react";
import { Routes, Route, useLocation } from "react-router";

import PageShell from "./components/layout/PageShell";
import PageStage from "./components/layout/PageStage";
import Home from "./pages/Home";
import Loader from "./components/loader/Loader";
import CaseStudy from "./pages/CaseStudy";
import { projects } from "./data/projects";
import Work from "./pages/Work";
import About from "./pages/About";

export default function App() {
  const location = useLocation();
  // App survives client-side navigation and remounts on a full refresh.
  const [loading, setLoading] = useState(
    () => !matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [showLoader, setShowLoader] = useState(loading);
  const reveal = useCallback(() => setLoading(false), []);
  const done = useCallback(() => setShowLoader(false), []);

  return (
    <>
      {/* the header and menu stay put; only the page inside changes */}
      <PageShell locked={loading}>
        <PageStage
          renderPage={(path) => (
            <Routes location={{ pathname: path, state: location.state }}>
              <Route path="/" element={<Home loading={loading} />} />
              <Route path="/work" element={<Work />} />
              <Route path="/about" element={<About />} />
              {projects.map(p => <Route key={p.slug} path={"/work/"+p.slug} element={<CaseStudy project={p}/>}/>)}
              <Route path="*" element={<NotFound/>}/>
            </Routes>
          )}
        />
      </PageShell>

      {showLoader && <Loader onReveal={reveal} onDone={done} />}
      <InkCursor />
    </>
  );
}
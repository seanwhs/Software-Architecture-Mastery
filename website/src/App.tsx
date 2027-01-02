import { Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { SiteHeader, SiteFooter } from "./routes/chrome";
import Home from "./routes/Home";
import Reader from "./routes/Reader";
import Tutorials from "./routes/Tutorials";
import Training from "./routes/Training";
import AiAge from "./routes/AiAge";
import Ops from "./routes/Ops";
import Lab from "./routes/Lab";
import Game from "./routes/Game";
import Library from "./routes/Library";
import Tracker from "./routes/Tracker";
import About from "./routes/About";
import Architecture from "./routes/Architecture";
import Playground from "./routes/Playground";
import Quiz from "./routes/Quiz";
import Glossary from "./routes/Glossary";
import Cases from "./routes/Cases";
import CheatSheets from "./routes/CheatSheets";
import Decisions from "./routes/Decisions";
import Simulations from "./routes/Simulations";
import Patterns from "./routes/Patterns";
import AntiPatterns from "./routes/AntiPatterns";
import Quality from "./routes/Quality";
import Katas from "./routes/Katas";
import Interview from "./routes/Interview";
import Adr from "./routes/Adr";
import { markVisited } from "./lib/tracker";

function RouteEffects() {
  const location = useLocation();
  useEffect(() => {
    // mastery tracker: every route visit is a learning signal (localStorage only)
    markVisited(window.localStorage, location.pathname);
    window.scrollTo(0, 0);
  }, [location.pathname]);
  return null;
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <RouteEffects />
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/ai-age" element={<AiAge />} />
          <Route path="/ops" element={<Ops />} />
          <Route path="/books/:docId?" element={<Reader />} />
          <Route path="/tutorials/:partId?" element={<Tutorials />} />
          <Route path="/architecture" element={<Architecture />} />
          <Route path="/training" element={<Training />} />
          <Route path="/lab" element={<Lab />} />
          <Route path="/game" element={<Game />} />
          <Route path="/playground" element={<Playground />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/glossary" element={<Glossary />} />
          <Route path="/cases" element={<Cases />} />
          <Route path="/cheatsheets" element={<CheatSheets />} />
          <Route path="/decisions" element={<Decisions />} />
          <Route path="/simulations" element={<Simulations />} />
          <Route path="/patterns" element={<Patterns />} />
          <Route path="/antipatterns" element={<AntiPatterns />} />
          <Route path="/quality" element={<Quality />} />
          <Route path="/katas" element={<Katas />} />
          <Route path="/interview" element={<Interview />} />
          <Route path="/adr" element={<Adr />} />
          <Route path="/library" element={<Library />} />
          <Route path="/tracker" element={<Tracker />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<Reader docIdOverride={undefined} />} />
        </Routes>
      </main>
      <SiteFooter />
    </div>
  );
}

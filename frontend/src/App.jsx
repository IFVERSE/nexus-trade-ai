import { useState } from "react";
import { ThemeProvider } from "./context/ThemeContext";
import Layout from "./components/Layout";
import PriceTickerBar from "./components/PriceTickerBar";
import DashboardPage from "./pages/DashboardPage";
import ScannerPage from "./pages/ScannerPage";
import SentimentPage from "./pages/SentimentPage";
import WalletPage from "./pages/WalletPage";
import DefiPage from "./pages/DefiPage";
import JournalPage from "./pages/JournalPage";
import PsychologyPage from "./pages/PsychologyPage";
import CoachPage from "./pages/CoachPage";

const PAGES = {
  dashboard: DashboardPage,
  scanner: ScannerPage,
  sentiment: SentimentPage,
  wallet: WalletPage,
  defi: DefiPage,
  journal: JournalPage,
  psychology: PsychologyPage,
  coach: CoachPage,
};

export default function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const PageComponent = PAGES[activePage] || PAGES.dashboard;

  return (
    <ThemeProvider>
      <div className="flex flex-col h-screen overflow-hidden">
        <PriceTickerBar />
        <div className="flex-1 overflow-hidden">
          <Layout activePage={activePage} setActivePage={setActivePage}>
            <PageComponent />
          </Layout>
        </div>
      </div>
    </ThemeProvider>
  );
}
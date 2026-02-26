import { useState } from 'react';
import AuthGate from './components/AuthGate';
import TabBar from './components/TabBar';
import PlanTab from './features/plan/PlanTab';
import ScoresTab from './features/scores/ScoresTab';
import CrsTab from './features/crs/CrsTab';
import EoiTab from './features/eoi/EoiTab';

type Tab = 'plan' | 'scores' | 'crs' | 'eoi';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('plan');

  return (
    <AuthGate>
    <div className="min-h-dvh pb-20 flex flex-col">
      <header className="sticky top-0 z-50 bg-bg/85 backdrop-blur-xl border-b border-border">
        <div className="flex items-center justify-between px-5 pt-4 pb-3">
          <h1 className="text-[22px] font-bold tracking-tight bg-linear-to-br from-text to-text-muted bg-clip-text text-transparent">
            🇨🇦 PR Gameplan
          </h1>
          <div className="text-[13px] text-text-muted font-mono flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-green animate-[pulse-dot_2s_infinite]" />
            In Progress
          </div>
        </div>
        <TabBar active={activeTab} onChange={setActiveTab} />
      </header>

      <main className="flex-1">
        {activeTab === 'plan' && <PlanTab />}
        {activeTab === 'scores' && <ScoresTab />}
        {activeTab === 'crs' && <CrsTab />}
        {activeTab === 'eoi' && <EoiTab />}
      </main>
    </div>
    </AuthGate>
  );
}

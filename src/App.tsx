import React, { useState } from 'react';
import { LearningProvider, useLearning } from './context/LearningContext';
import type { NavTab } from './types/curriculum';
import { AppShell } from './components/layout/AppShell';
import { OnboardingFlow } from './components/onboarding/OnboardingFlow';
import { BentoDashboard } from './components/dashboard/BentoDashboard';
import { UnitPlayer } from './components/lesson/UnitPlayer';
import { IpaStudioView } from './components/ipa/IpaStudioView';
import { MistakeBankView } from './components/mistakes/MistakeBankView';
import { SandboxView } from './components/sandbox/SandboxView';
import { ALL_UNIT_IDS } from './data/curriculum';

const LinguaForgeAppInner: React.FC = () => {
  const { state } = useLearning();
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [activeUnitId, setActiveUnitId] = useState<string | null>(null);
  const [retakingPlacement, setRetakingPlacement] = useState(false);

  // First-time user onboarding gate
  if (!state.hasCompletedOnboarding) {
    return (
      <OnboardingFlow
        initialMode="welcome"
        onFinishToDashboard={() => {
          setActiveTab('dashboard');
          setActiveUnitId(null);
        }}
        onStartUnitOne={() => {
          setActiveTab('dashboard');
          setActiveUnitId(ALL_UNIT_IDS[0]);
        }}
      />
    );
  }

  // On-demand placement retake from sidebar
  if (retakingPlacement) {
    return (
      <OnboardingFlow
        initialMode="placement"
        onFinishToDashboard={() => {
          setRetakingPlacement(false);
          setActiveTab('dashboard');
          setActiveUnitId(null);
        }}
        onStartUnitOne={() => {
          setRetakingPlacement(false);
          setActiveUnitId(ALL_UNIT_IDS[0]);
        }}
        onCancelPlacement={() => setRetakingPlacement(false)}
      />
    );
  }

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={(tab) => {
        setActiveUnitId(null);
        setActiveTab(tab);
      }}
      onLaunchPlacement={() => {
        setActiveUnitId(null);
        setRetakingPlacement(true);
      }}
    >
      {activeUnitId ? (
        <UnitPlayer
          key={activeUnitId}
          unitId={activeUnitId}
          onExit={() => setActiveUnitId(null)}
          onStartUnit={(nextId) => setActiveUnitId(nextId)}
          onOpenMistakes={() => {
            setActiveUnitId(null);
            setActiveTab('mistakes');
          }}
        />
      ) : (
        <>
          {activeTab === 'dashboard' && (
            <BentoDashboard
              onStartUnit={(unitId) => setActiveUnitId(unitId)}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}
          {activeTab === 'ipa' && <IpaStudioView />}
          {activeTab === 'mistakes' && (
            <MistakeBankView onReturnDashboard={() => setActiveTab('dashboard')} />
          )}
          {activeTab === 'sandbox' && <SandboxView />}
        </>
      )}
    </AppShell>
  );
};

export function App() {
  return (
    <LearningProvider>
      <LinguaForgeAppInner />
    </LearningProvider>
  );
}

export default App;

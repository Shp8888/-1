import { useState } from 'react';
import { Award, X } from 'lucide-react';
import { AppleAdaptiveActivity } from './components/AppleAdaptiveActivity';
import { GameSessionRunner } from './components/GameSessionRunner';
import { GamesHubScreen } from './components/GamesHubScreen';
import { HomeScreen } from './components/HomeScreen';
import { DesktopSidebar, MobileBottomNav, MobileHeader } from './components/Navigation';
import { ParentDashboardScreen } from './components/ParentDashboardScreen';
import { ProfileSettingsScreen } from './components/ProfileSettingsScreen';
import { RewardsScreen } from './components/RewardsScreen';
import { SensoryBreakModal } from './components/SensoryBreakModal';
import { WorldDetailScreen } from './components/WorldDetailScreen';
import { WorldsScreen } from './components/WorldsScreen';
import { useMadarekStore } from './hooks/useMadarekStore';
import type { GameType, LearningWorldId, ScreenId } from './types/madarek';
import { playSfx, stopSpeaking } from './utils/audio';

export default function App() {
  const {
    profile,
    stats,
    overallProgress,
    newlyUnlockedBadge,
    clearNewlyUnlockedBadge,
    updateProfile,
    visitWorld,
    recordSkillAttempt,
    recordSessionComplete,
    recordAdaptiveResult,
    recordExperimentComplete,
    recordColoringComplete,
    recordCalmBreak,
    resetAllData,
  } = useMadarekStore();

  const [screen, setScreen] = useState<ScreenId>('home');
  const [activeWorld, setActiveWorld] = useState<LearningWorldId>('letters');
  const [activeGameType, setActiveGameType] = useState<GameType>('choice');
  const [breakOpen, setBreakOpen] = useState(false);

  const navigate = (next: ScreenId) => {
    stopSpeaking();
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openWorld = (worldId: LearningWorldId) => {
    setActiveWorld(worldId);
    visitWorld(worldId);
    navigate('worldDetail');
  };

  const startGame = (worldId: LearningWorldId, gameType: GameType) => {
    setActiveWorld(worldId);
    setActiveGameType(gameType);
    visitWorld(worldId);
    navigate('gameSession');
  };

  const toggleCalm = () => {
    const next = profile.displayTheme === 'calm' ? 'default' : 'calm';
    updateProfile({ displayTheme: next });
    playSfx('tap', profile.soundEffects, next === 'calm');
  };

  const toggleVoice = () => {
    const next = !profile.voiceEnabled;
    if (!next) stopSpeaking();
    updateProfile({ voiceEnabled: next });
  };

  const openBreak = () => {
    stopSpeaking();
    setBreakOpen(true);
    recordCalmBreak();
  };

  return (
    <div className="min-h-screen flex bg-[var(--mdk-canvas)] text-[var(--mdk-ink)]" dir="rtl">
      {/* Desktop Right Navigation Rail (RTL) */}
      <DesktopSidebar
        currentScreen={screen}
        onNavigate={navigate}
        stars={stats.stars}
        profile={profile}
        onToggleCalm={toggleCalm}
        onToggleVoice={toggleVoice}
        onOpenBreak={openBreak}
      />

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <MobileHeader
          onNavigate={navigate}
          stars={stats.stars}
          profile={profile}
          onToggleCalm={toggleCalm}
          onToggleVoice={toggleVoice}
        />

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7 pb-24 lg:pb-10">
          {screen === 'home' && (
            <HomeScreen
              profile={profile}
              stats={stats}
              overallProgress={overallProgress}
              onNavigate={navigate}
              onOpenWorld={openWorld}
              onStartQuickPlay={() => navigate('appleAdaptive')}
              onOpenBreak={openBreak}
            />
          )}

          {screen === 'appleAdaptive' && (
            <AppleAdaptiveActivity
              profile={profile}
              onExit={() => navigate('home')}
              onOpenBreak={openBreak}
              onResultSaved={recordAdaptiveResult}
            />
          )}

          {screen === 'worlds' && (
            <WorldsScreen
              profile={profile}
              stats={stats}
              onOpenWorld={openWorld}
            />
          )}

          {screen === 'worldDetail' && (
            <WorldDetailScreen
              worldId={activeWorld}
              profile={profile}
              progress={stats.worldProgress[activeWorld] || 0}
              onBack={() => navigate('worlds')}
              onStartGame={startGame}
              onExperimentComplete={recordExperimentComplete}
              onColoringComplete={recordColoringComplete}
            />
          )}

          {screen === 'games' && (
            <GamesHubScreen
              onStartGame={startGame}
              onOpenAppleActivity={() => navigate('appleAdaptive')}
            />
          )}

          {screen === 'gameSession' && (
            <GameSessionRunner
              worldId={activeWorld}
              gameType={activeGameType}
              profile={profile}
              onExit={() => navigate('games')}
              onOpenBreak={openBreak}
              onSkillAttempt={recordSkillAttempt}
              onSessionComplete={recordSessionComplete}
            />
          )}

          {screen === 'rewards' && (
            <RewardsScreen
              profile={profile}
              stats={stats}
              onSelectMascot={(mascot) => updateProfile({ mascot })}
            />
          )}

          {screen === 'profile' && (
            <ProfileSettingsScreen
              profile={profile}
              stats={stats}
              onUpdateProfile={updateProfile}
              onResetAllData={resetAllData}
            />
          )}

          {screen === 'parentDashboard' && (
            <ParentDashboardScreen profile={profile} stats={stats} />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav currentScreen={screen} onNavigate={navigate} />

      {/* Gentle Sensory Breathing Break Overlay */}
      <SensoryBreakModal
        open={breakOpen}
        mascotId={profile.mascot}
        onClose={() => setBreakOpen(false)}
      />

      {/* Badge Unlocked Celebration Toast */}
      {newlyUnlockedBadge && (
        <div
          role="status"
          className="fixed top-18 lg:top-6 left-1/2 -translate-x-1/2 z-50 rounded-2xl bg-[#EEF4EF] border-2 border-[#5E7F69] px-5 py-3 shadow-md flex items-center gap-3 animate-soft-pop"
        >
          <Award size={22} className="text-[#4F7E5B] shrink-0" />
          <div className="text-sm font-bold text-[var(--mdk-ink)] whitespace-nowrap">
            إنجاز جديد: {newlyUnlockedBadge}!
          </div>
          <button
            type="button"
            onClick={clearNewlyUnlockedBadge}
            className="text-[var(--mdk-ink-muted)] cursor-pointer"
            aria-label="إغلاق"
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

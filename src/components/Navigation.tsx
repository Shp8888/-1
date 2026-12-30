import {
  BarChart3,
  BookOpen,
  Gamepad2,
  Home,
  Leaf,
  Settings,
  Star,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { ChildProfile, ScreenId } from '../types/madarek';
import { Mascot } from './Mascot';

const LOGO_SRC = '/assets/aistudio/82bdab4d-bcd8-4df7-b69f-1767b3c134ff__1__ecc876fe.jpeg';

interface NavProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  stars: number;
  profile: ChildProfile;
  onToggleCalm: () => void;
  onToggleVoice: () => void;
  onOpenBreak: () => void;
}

const DESKTOP_LINKS: { id: ScreenId; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'الرئيسية', icon: Home },
  { id: 'worlds', label: 'العوالم التعليمية', icon: BookOpen },
  { id: 'games', label: 'الألعاب التعليمية', icon: Gamepad2 },
  { id: 'rewards', label: 'إنجازاتي', icon: Trophy },
  { id: 'profile', label: 'ملفي والإعدادات', icon: Settings },
  { id: 'parentDashboard', label: 'التقارير', icon: BarChart3 },
];

const MOBILE_TABS: { id: ScreenId; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'الرئيسية', icon: Home },
  { id: 'worlds', label: 'العوالم', icon: BookOpen },
  { id: 'games', label: 'الألعاب', icon: Gamepad2 },
  { id: 'parentDashboard', label: 'التقارير', icon: BarChart3 },
  { id: 'profile', label: 'الإعدادات', icon: Settings },
];

export function DesktopSidebar({
  currentScreen,
  onNavigate,
  stars,
  profile,
  onToggleCalm,
  onToggleVoice,
  onOpenBreak,
}: NavProps) {
  const isCalm = profile.displayTheme === 'calm';
  const activeKey =
    currentScreen === 'worldDetail'
      ? 'worlds'
      : currentScreen === 'gameSession' || currentScreen === 'appleAdaptive'
        ? 'games'
        : currentScreen;

  return (
    <aside className="hidden lg:flex flex-col w-64 shrink-0 border-l border-[var(--mdk-border)] bg-[var(--mdk-surface)] min-h-screen sticky top-0 h-screen px-4 py-6">
      {/* Brand Lockup */}
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="flex flex-col items-center gap-1 pb-5 mb-4 border-b border-[var(--mdk-border)] cursor-pointer"
      >
        <img
          src={LOGO_SRC}
          alt="شعار مدارك"
          className="h-24 w-auto object-contain madarek-logo-blend"
        />
        <span className="text-xs text-[var(--mdk-ink-muted)] text-center">
          نتعلم بطريقتنا، ونكتشف قدراتنا
        </span>
      </button>

      {/* Primary nav links */}
      <nav className="flex flex-col gap-1.5 flex-1">
        {DESKTOP_LINKS.map((item) => {
          const Icon = item.icon;
          const isActive = activeKey === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[48px] ${
                isActive
                  ? 'bg-[var(--mdk-accent-soft)] text-[var(--mdk-ink)] font-semibold'
                  : 'text-[var(--mdk-ink-muted)] hover:bg-[var(--mdk-surface-soft)] hover:text-[var(--mdk-ink)]'
              }`}
            >
              <Icon
                size={20}
                className={isActive ? 'text-[var(--mdk-accent)]' : 'text-[var(--mdk-ink-muted)]'}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Child status & gentle toggles */}
      <div className="pt-4 border-t border-[var(--mdk-border)] space-y-3">
        <div className="flex items-center gap-3 px-2">
          <Mascot id={profile.mascot} mood="happy" size={40} />
          <div className="min-w-0 flex-1">
            <div className="text-sm font-bold text-[var(--mdk-ink)] truncate">
              {profile.name}
            </div>
            <div className="flex items-center gap-1 text-xs text-[var(--mdk-ink-muted)] tabular-nums">
              <Star size={13} className="text-[#D9A036] fill-[#D9A036]" />
              <span>{stars} نجمة</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onToggleCalm}
            className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              isCalm
                ? 'bg-[var(--mdk-accent-soft)] border-[var(--mdk-accent)] text-[var(--mdk-ink)]'
                : 'bg-[var(--mdk-surface)] border-[var(--mdk-border)] text-[var(--mdk-ink-muted)] hover:bg-[var(--mdk-surface-soft)]'
            }`}
            title="الوضع الهادئ"
          >
            <Leaf size={14} />
            <span>{isCalm ? 'هادئ ✓' : 'وضع هادئ'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleVoice}
            className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              profile.voiceEnabled
                ? 'bg-[var(--mdk-surface)] border-[var(--mdk-border)] text-[var(--mdk-ink)]'
                : 'bg-[var(--mdk-rose-soft)] border-[var(--mdk-rose-border)] text-[var(--mdk-ink-muted)]'
            }`}
            title="تشغيل أو إيقاف النطق"
          >
            {profile.voiceEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            <span>{profile.voiceEnabled ? 'الصوت' : 'صامت'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenBreak}
          className="w-full py-2.5 px-3 rounded-xl bg-[var(--mdk-sky-soft)] border border-[var(--mdk-sky-border)] text-xs font-medium text-[var(--mdk-ink)] hover:opacity-90 transition-opacity cursor-pointer"
        >
          🍃 استراحة تنفّس قصيرة
        </button>
      </div>
    </aside>
  );
}

export function MobileHeader({
  onNavigate,
  stars,
  profile,
  onToggleCalm,
  onToggleVoice,
}: Omit<NavProps, 'currentScreen' | 'onOpenBreak'>) {
  const isCalm = profile.displayTheme === 'calm';
  return (
    <header className="lg:hidden sticky top-0 z-30 h-14 px-4 flex items-center justify-between gap-2 bg-[var(--mdk-surface)]/95 backdrop-blur-md border-b border-[var(--mdk-border)]">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="flex items-center gap-2 cursor-pointer shrink-0"
      >
        <img
          src={LOGO_SRC}
          alt="مدارك"
          className="h-10 w-auto object-contain madarek-logo-blend"
        />
        <span className="font-display font-bold text-lg text-[var(--mdk-ink)] whitespace-nowrap">
          مدارك
        </span>
      </button>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onNavigate('rewards')}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[var(--mdk-gold-soft)] border border-[#E8D8A9] text-xs font-bold text-[var(--mdk-ink)] tabular-nums min-h-[38px] cursor-pointer"
          aria-label="النجوم والإنجازات"
        >
          <Star size={14} className="text-[#D9A036] fill-[#D9A036]" />
          <span>{stars}</span>
        </button>

        <button
          type="button"
          onClick={onToggleVoice}
          className="w-10 h-10 rounded-xl border border-[var(--mdk-border)] bg-[var(--mdk-surface)] flex items-center justify-center text-[var(--mdk-ink)] cursor-pointer"
          aria-label={profile.voiceEnabled ? 'إيقاف الصوت' : 'تشغيل الصوت'}
        >
          {profile.voiceEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>

        <button
          type="button"
          onClick={onToggleCalm}
          className={`w-10 h-10 rounded-xl border flex items-center justify-center cursor-pointer ${
            isCalm
              ? 'bg-[var(--mdk-accent-soft)] border-[var(--mdk-accent)] text-[var(--mdk-accent)]'
              : 'bg-[var(--mdk-surface)] border-[var(--mdk-border)] text-[var(--mdk-ink-muted)]'
          }`}
          aria-label="الوضع الهادئ"
        >
          <Leaf size={18} />
        </button>
      </div>
    </header>
  );
}

export function MobileBottomNav({
  currentScreen,
  onNavigate,
}: {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
}) {
  const activeKey =
    currentScreen === 'worldDetail'
      ? 'worlds'
      : currentScreen === 'gameSession'
        ? 'games'
        : currentScreen === 'rewards'
          ? 'home'
          : currentScreen;

  return (
    <nav
      aria-label="التنقل الرئيسي"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--mdk-surface)]/95 backdrop-blur-md border-t border-[var(--mdk-border)] pb-safe"
    >
      <div className="grid grid-cols-5 items-center h-16 px-1">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeKey === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[48px] rounded-xl transition-colors cursor-pointer ${
                isActive
                  ? 'text-[var(--mdk-accent)] font-bold'
                  : 'text-[var(--mdk-ink-muted)] font-medium'
              }`}
            >
              <Icon size={21} strokeWidth={isActive ? 2.4 : 1.9} />
              <span className="text-[11px] whitespace-nowrap">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

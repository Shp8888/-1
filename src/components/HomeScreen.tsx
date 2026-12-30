import {
  ArrowLeft,
  BookOpen,
  Gamepad2,
  HeartHandshake,
  Leaf,
  Play,
  Trophy,
  UserCircle2,
  Volume2,
} from 'lucide-react';
import { WORLDS } from '../data/worldsData';
import type {
  ChildProfile,
  LearningWorldId,
  MadarekStoreStats,
  ScreenId,
} from '../types/madarek';
import { speakArabic } from '../utils/audio';
import { Mascot } from './Mascot';

interface HomeScreenProps {
  profile: ChildProfile;
  stats: MadarekStoreStats;
  overallProgress: number;
  onNavigate: (screen: ScreenId) => void;
  onOpenWorld: (worldId: LearningWorldId) => void;
  onStartQuickPlay: () => void;
  onOpenBreak: () => void;
}

export function HomeScreen({
  profile,
  stats,
  overallProgress,
  onNavigate,
  onOpenWorld,
  onStartQuickPlay,
  onOpenBreak,
}: HomeScreenProps) {
  const greetText = `أهلاً يا ${profile.name}! مستعد نبدأ رحلة جديدة من التعلم؟`;

  return (
    <div className="space-y-6 pb-8">
      {/* Top Friendly Welcome Hero — matching attached Madarek aesthetic */}
      <section className="rounded-3xl bg-[#EEF4EF] border border-[#C7D9CD] p-5 sm:p-7 flex flex-col sm:flex-row items-center gap-5">
        <div className="shrink-0">
          <Mascot id={profile.mascot} mood="happy" size={108} />
        </div>
        <div className="flex-1 text-center sm:text-right space-y-2">
          <p className="text-sm font-medium text-[var(--mdk-accent)]">
            مرحباً بك في مدارك
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--mdk-ink)] leading-tight">
            أهلاً يا {profile.name}!
          </h1>
          <p className="text-sm sm:text-base text-[var(--mdk-ink-muted)] max-w-xl">
            نتعلم بطريقتنا، ونكتشف قدراتنا — اختر ما تحب اليوم وخذ وقتك بكل هدوء.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-3">
            <button
              type="button"
              onClick={onStartQuickPlay}
              className="min-h-[52px] px-7 rounded-2xl bg-[var(--mdk-accent)] hover:bg-[var(--mdk-accent-hover)] text-white font-bold text-base flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Play size={19} className="fill-white" />
              <span>ابدأ التعلم</span>
            </button>

            <button
              type="button"
              onClick={() =>
                speakArabic(greetText, {
                  enabled: true,
                  rate: profile.speechRate,
                })
              }
              className="min-h-[52px] px-4 rounded-2xl bg-[var(--mdk-surface)] border border-[var(--mdk-sage-border)] text-[var(--mdk-ink)] font-medium text-sm flex items-center gap-2 hover:bg-[var(--mdk-surface-soft)] transition-colors cursor-pointer"
            >
              <Volume2 size={18} className="text-[var(--mdk-accent)]" />
              <span>اسمع الترحيب</span>
            </button>
          </div>
        </div>
      </section>

      {/* Progress & Gentle Summary Card */}
      <section className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 sm:p-6 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <h2 className="font-display text-lg font-bold text-[var(--mdk-ink)]">
              مستوى التقدم
            </h2>
            <p className="text-xs sm:text-sm text-[var(--mdk-ink-muted)]">
              {stats.totalActivitiesCompleted === 0
                ? 'بداية رحلتك التعليمية — كل خطوة صغيرة تقرّبك من إنجاز جديد'
                : `أكملت ${stats.totalActivitiesCompleted} أنشطة وجمعت ${stats.stars} نجمة`}
            </p>
          </div>
          <span className="font-display text-3xl font-extrabold text-[var(--mdk-accent)] tabular-nums">
            {overallProgress}%
          </span>
        </div>

        <div className="w-full h-3.5 rounded-full bg-[var(--mdk-surface-soft)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[var(--mdk-accent)] transition-all duration-300"
            style={{ width: `${Math.max(overallProgress > 0 ? 6 : 0, overallProgress)}%` }}
          />
        </div>
      </section>

      {/* Featured Programmer 2 Activity: Screen 5 (Apple Counting) -> Screen 6 (Drag & Drop) */}
      <section className="rounded-3xl bg-[#FDF2EB] border border-[#ECD7C6] p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4 text-center sm:text-right">
          <div className="w-14 h-14 rounded-2xl bg-white/85 flex items-center justify-center text-3xl shrink-0">
            🍎
          </div>
          <div className="space-y-0.5">
            <h2 className="font-display text-lg font-bold text-[var(--mdk-ink)]">
              نشاط العد بالتفاحات التكيفي (الشاشتين 5 و6)
            </h2>
            <p className="text-xs sm:text-sm text-[var(--mdk-ink-muted)]">
              يبدأ بالعد البصري وينتقل تلقائياً إلى السحب والإفلات عند الحاجة، ثم يحفظ النتيجة.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('appleAdaptive')}
          className="min-h-[48px] px-6 rounded-2xl bg-[var(--mdk-ink)] hover:opacity-90 text-white font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer"
        >
          جرّب النشاط الآن
        </button>
      </section>

      {/* Quick Action Cards (exact buttons requested in brief!) */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold text-[var(--mdk-ink)]">
          الوصول السريع
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => onNavigate('games')}
            className="rounded-3xl bg-[#FBF6E6] border border-[#E8D8A9] p-5 text-right space-y-2 hover:opacity-95 active:scale-[0.98] transition cursor-pointer min-h-[124px] flex flex-col justify-between"
          >
            <Gamepad2 size={28} className="text-[#C9962B]" />
            <div>
              <div className="font-display text-lg font-bold text-[var(--mdk-ink)]">
                الألعاب التعليمية
              </div>
              <div className="text-xs text-[var(--mdk-ink-muted)]">
                10 ألعاب تفاعلية ممتعة
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('rewards')}
            className="rounded-3xl bg-[#FDF2EB] border border-[#ECD7C6] p-5 text-right space-y-2 hover:opacity-95 active:scale-[0.98] transition cursor-pointer min-h-[124px] flex flex-col justify-between"
          >
            <Trophy size={28} className="text-[#C97B4A]" />
            <div>
              <div className="font-display text-lg font-bold text-[var(--mdk-ink)]">
                إنجازاتي
              </div>
              <div className="text-xs text-[var(--mdk-ink-muted)] tabular-nums">
                {stats.stars} نجمة · {stats.unlockedBadges.length} شارات
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="rounded-3xl bg-[#EEF4EF] border border-[#C7D9CD] p-5 text-right space-y-2 hover:opacity-95 active:scale-[0.98] transition cursor-pointer min-h-[124px] flex flex-col justify-between"
          >
            <UserCircle2 size={28} className="text-[#5E7F69]" />
            <div>
              <div className="font-display text-lg font-bold text-[var(--mdk-ink)]">
                ملفي الشخصي
              </div>
              <div className="text-xs text-[var(--mdk-ink-muted)]">
                الشخصية والصوت والهدوء
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('parentDashboard')}
            className="rounded-3xl bg-[#EDF4F8] border border-[#C9DCE7] p-5 text-right space-y-2 hover:opacity-95 active:scale-[0.98] transition cursor-pointer min-h-[124px] flex flex-col justify-between"
          >
            <HeartHandshake size={28} className="text-[#4A7C9D]" />
            <div>
              <div className="font-display text-lg font-bold text-[var(--mdk-ink)]">
                ولي الأمر والمعلم
              </div>
              <div className="text-xs text-[var(--mdk-ink-muted)]">
                لوحة المتابعة وتقارير التقدم
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* The 6 Learning Worlds Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-bold text-[var(--mdk-ink)]">
            العوالم التعليمية
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('worlds')}
            className="text-sm font-medium text-[var(--mdk-accent)] flex items-center gap-1 hover:underline cursor-pointer"
          >
            <BookOpen size={16} />
            <span>عرض الكل</span>
            <ArrowLeft size={15} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {WORLDS.map((world) => {
            const prog = stats.worldProgress[world.id] || 0;
            const isFocus = profile.focusWorlds.includes(world.id);
            return (
              <button
                key={world.id}
                type="button"
                onClick={() => onOpenWorld(world.id)}
                className={`rounded-3xl ${world.bgClass} border ${world.borderClass} p-5 text-right space-y-3 hover:opacity-95 active:scale-[0.99] transition cursor-pointer`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="text-4xl leading-none" role="img" aria-hidden="true">
                    {world.emoji}
                  </span>
                  <span className="text-xs text-[var(--mdk-ink-muted)] tabular-nums">
                    {world.ageRange}
                    {isFocus ? ' · مفضّل' : ''}
                  </span>
                </div>
                <div className="space-y-1">
                  <h3 className="font-display text-xl font-bold text-[var(--mdk-ink)]">
                    {world.title}
                  </h3>
                  <p className="text-sm text-[var(--mdk-ink-muted)]">
                    {world.subtitle}
                  </p>
                </div>
                <div className="pt-1 space-y-1">
                  <div className="flex items-center justify-between text-xs text-[var(--mdk-ink-muted)] tabular-nums">
                    <span>التقدم</span>
                    <span>{prog}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/75 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.max(prog > 0 ? 8 : 0, prog)}%`,
                        backgroundColor: world.accentColor,
                      }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Subtle sensory break card for mobile convenience */}
      <section className="lg:hidden">
        <button
          type="button"
          onClick={onOpenBreak}
          className="w-full min-h-[52px] rounded-2xl bg-[var(--mdk-sky-soft)] border border-[var(--mdk-sky-border)] px-4 py-3 flex items-center justify-center gap-2 text-sm font-medium text-[var(--mdk-ink)] cursor-pointer"
        >
          <Leaf size={18} className="text-[var(--mdk-accent)]" />
          <span>هل تحتاج استراحة تنفّس قصيرة وهادئة؟</span>
        </button>
      </section>
    </div>
  );
}

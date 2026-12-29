import { useState } from 'react';
import { Check, ShieldCheck, Trash2, Volume2 } from 'lucide-react';
import { WORLDS } from '../data/worldsData';
import type {
  ChildProfile,
  DisplayTheme,
  EducationStage,
  LearningWorldId,
  MadarekStoreStats,
  Modality,
  ResponsePace,
} from '../types/madarek';
import { speakArabic } from '../utils/audio';
import { Mascot, MASCOTS } from './Mascot';

interface ProfileSettingsScreenProps {
  profile: ChildProfile;
  stats: MadarekStoreStats;
  onUpdateProfile: (patch: Partial<ChildProfile>) => void;
  onResetAllData: () => void;
}

const AGES = [4, 5, 6, 7, 8, 9, 10, 11];

export function ProfileSettingsScreen({
  profile,
  stats,
  onUpdateProfile,
  onResetAllData,
}: ProfileSettingsScreenProps) {
  const [savedToast, setSavedToast] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const toggleFocusWorld = (id: LearningWorldId) => {
    const exists = profile.focusWorlds.includes(id);
    const next = exists
      ? profile.focusWorlds.filter((w) => w !== id)
      : [...profile.focusWorlds, id];
    onUpdateProfile({ focusWorlds: next });
  };

  const toggleModality = (m: Modality) => {
    const exists = profile.preferredModalities.includes(m);
    const next = exists
      ? profile.preferredModalities.filter((x) => x !== m)
      : [...profile.preferredModalities, m];
    onUpdateProfile({ preferredModalities: next.length ? next : ['visual'] });
  };

  const notifySaved = () => {
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 1800);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-10">
      <header className="space-y-1">
        <h1 className="font-display text-3xl font-extrabold text-[var(--mdk-ink)]">
          إعداد ملف الطفل والإعدادات
        </h1>
        <p className="text-sm text-[var(--mdk-ink-muted)]">
          خلّينا نتعرف على طفلك ونجهّز له تجربة تعلم هادئة تناسب احتياجاته واهتماماته — دون أي تشخيص طبي أو تصنيف تلقائي.
        </p>
      </header>

      {/* 1. Basic Info (matches attached screenshots!) */}
      <section className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 sm:p-6 space-y-5">
        <h2 className="font-display text-xl font-bold text-[var(--mdk-ink)]">
          البيانات الأساسية
        </h2>

        <div className="space-y-2">
          <label className="block text-sm font-bold text-[var(--mdk-ink)]">
            اسم الطفل
          </label>
          <input
            type="text"
            value={profile.name}
            onChange={(e) => onUpdateProfile({ name: e.target.value || 'بطل مدارك' })}
            placeholder="اكتب اسم الطفل"
            className="w-full min-h-[50px] px-4 rounded-2xl bg-[var(--mdk-canvas)] border border-[var(--mdk-border)] text-[var(--mdk-ink)] font-medium focus:border-[var(--mdk-accent)] outline-none"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-bold text-[var(--mdk-ink)]">
            عمر الطفل
          </label>
          <div className="flex flex-wrap gap-2">
            {AGES.map((age) => {
              const active = profile.age === age;
              return (
                <button
                  key={age}
                  type="button"
                  onClick={() => onUpdateProfile({ age })}
                  className={`w-12 h-12 rounded-full font-display font-bold text-base tabular-nums transition cursor-pointer ${
                    active
                      ? 'bg-[var(--mdk-accent)] text-white'
                      : 'bg-[var(--mdk-accent-soft)] text-[var(--mdk-ink)] hover:opacity-85'
                  }`}
                >
                  {age}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-bold text-[var(--mdk-ink)]">
            المرحلة المناسبة
          </label>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'kg', label: 'تمهيدي' },
                { id: 'primary', label: 'ابتدائي' },
                { id: 'unspecified', label: 'غير محدد' },
              ] as { id: EducationStage; label: string }[]
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onUpdateProfile({ stage: s.id })}
                className={`min-h-[46px] px-5 rounded-2xl border text-sm font-bold cursor-pointer ${
                  profile.stage === s.id
                    ? 'bg-[var(--mdk-accent-soft)] border-[var(--mdk-accent)] text-[var(--mdk-ink)]'
                    : 'bg-[var(--mdk-canvas)] border-[var(--mdk-border)] text-[var(--mdk-ink-muted)]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-bold text-[var(--mdk-ink)]">
            الشخصية الكرتونية المرشدة
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {MASCOTS.map((m) => {
              const unlocked = stats.unlockedMascots.includes(m.id) || stats.stars >= m.starsRequired;
              const active = profile.mascot === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => onUpdateProfile({ mascot: m.id })}
                  className={`p-3 rounded-2xl border-2 flex flex-col items-center gap-1 transition ${
                    active
                      ? 'bg-[var(--mdk-accent-soft)] border-[var(--mdk-accent)]'
                      : unlocked
                        ? 'bg-[var(--mdk-canvas)] border-[var(--mdk-border)] cursor-pointer'
                        : 'bg-[var(--mdk-surface-soft)] border-[var(--mdk-border)] opacity-50'
                  }`}
                >
                  <Mascot id={m.id} mood="happy" size={50} />
                  <span className="text-xs font-bold text-[var(--mdk-ink)]">{m.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-bold text-[var(--mdk-ink)]">
            ملاحظات عامة لولي الأمر (اختياري)
          </label>
          <textarea
            rows={2}
            value={profile.notes}
            onChange={(e) => onUpdateProfile({ notes: e.target.value })}
            placeholder="مثال: يفضل الشرح الصوتي الهادئ أو الأنشطة البصرية..."
            className="w-full p-3.5 rounded-2xl bg-[var(--mdk-canvas)] border border-[var(--mdk-border)] text-sm text-[var(--mdk-ink)] outline-none focus:border-[var(--mdk-accent)]"
          />
        </div>
      </section>

      {/* 2. Focus Worlds (matches screenshot 2!) */}
      <section className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold text-[var(--mdk-ink)]">
            المجالات التي نود التركيز عليها
          </h2>
          <p className="text-xs text-[var(--mdk-ink-muted)]">
            يختار ولي الأمر أو المعلم المجالات بحرية تامة دون أي تصنيف تلقائي للطفل.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {WORLDS.map((w) => {
            const checked = profile.focusWorlds.includes(w.id);
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => toggleFocusWorld(w.id)}
                className={`p-4 rounded-2xl border-2 text-right space-y-1 transition cursor-pointer ${
                  checked
                    ? `${w.bgClass} border-[var(--mdk-accent)]`
                    : 'bg-[var(--mdk-canvas)] border-[var(--mdk-border)]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{w.emoji}</span>
                  {checked && <Check size={16} className="text-[var(--mdk-accent)]" />}
                </div>
                <div className="font-bold text-sm text-[var(--mdk-ink)]">{w.title}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Adaptive Learning Settings (matches screenshot 3!) */}
      <section className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 sm:p-6 space-y-5">
        <h2 className="font-display text-xl font-bold text-[var(--mdk-ink)]">
          إعداد التعلم التكيفي
        </h2>

        <div className="flex items-center justify-between gap-4 rounded-2xl bg-[var(--mdk-accent-soft)] p-4">
          <div className="space-y-0.5">
            <div className="text-sm font-bold text-[var(--mdk-ink)]">
              تفعيل التلميحات والتكيف الذكي
            </div>
            <p className="text-xs text-[var(--mdk-ink-muted)]">
              يعدّل التطبيق طريقة تقديم السؤال تلقائياً بـ 5 مراحل لطيفة عند التأخر أو الحاجة.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={profile.adaptiveEnabled}
            onClick={() => onUpdateProfile({ adaptiveEnabled: !profile.adaptiveEnabled })}
            className={`w-14 h-8 rounded-full p-1 transition shrink-0 cursor-pointer ${
              profile.adaptiveEnabled ? 'bg-[var(--mdk-accent)]' : 'bg-[#C5CCC7]'
            }`}
          >
            <div
              className={`w-6 h-6 rounded-full bg-white transition-transform ${
                profile.adaptiveEnabled ? '-translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="space-y-2">
          <div className="text-sm font-bold text-[var(--mdk-ink)]">وتيرة الانتظار قبل التلميح</div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'calm', label: 'هادئة (18 ث)' },
                { id: 'medium', label: 'متوسطة (13 ث)' },
                { id: 'fast', label: 'سريعة (9 ث)' },
              ] as { id: ResponsePace; label: string }[]
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onUpdateProfile({ responsePace: p.id })}
                className={`min-h-[46px] rounded-2xl border text-xs sm:text-sm font-bold cursor-pointer ${
                  profile.responsePace === p.id
                    ? 'bg-[var(--mdk-accent-soft)] border-[var(--mdk-accent)] text-[var(--mdk-ink)]'
                    : 'bg-[var(--mdk-canvas)] border-[var(--mdk-border)] text-[var(--mdk-ink-muted)]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Sensory Profile & Display Preferences (matches screenshot 6!) */}
      <section className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 sm:p-6 space-y-5">
        <h2 className="font-display text-xl font-bold text-[var(--mdk-ink)]">
          الملف الحسي وتفضيلات العرض والصوت
        </h2>

        <div className="space-y-2.5">
          <div className="text-sm font-bold text-[var(--mdk-ink)]">
            عناصر نود تخفيفها لراحة الطفل:
          </div>
          {(
            [
              { key: 'loudSounds', label: 'الأصوات العالية (خفض مستوى المؤثرات)' },
              { key: 'visualClutter', label: 'الازدحام البصري' },
              { key: 'fastEffects', label: 'المؤثرات والحركات السريعة' },
            ] as const
          ).map((item) => {
            const active = profile.sensoryFlags[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() =>
                  onUpdateProfile({
                    sensoryFlags: { ...profile.sensoryFlags, [item.key]: !active },
                  })
                }
                className={`w-full min-h-[50px] px-4 rounded-2xl border flex items-center justify-between text-sm font-medium cursor-pointer ${
                  active
                    ? 'bg-[var(--mdk-accent-soft)] border-[var(--mdk-accent)] text-[var(--mdk-ink)]'
                    : 'bg-[var(--mdk-canvas)] border-[var(--mdk-border)] text-[var(--mdk-ink-muted)]'
                }`}
              >
                <span>{item.label}</span>
                <span className="font-bold">{active ? 'مفعّل ✓' : 'غير مفعّل'}</span>
              </button>
            );
          })}
        </div>

        <div className="space-y-2">
          <div className="text-sm font-bold text-[var(--mdk-ink)]">نمط الألوان والوضوح</div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'default', label: 'دافئ' },
                { id: 'calm', label: 'ألوان هادئة' },
                { id: 'highContrast', label: 'تباين عالٍ' },
              ] as { id: DisplayTheme; label: string }[]
            ).map((theme) => (
              <button
                key={theme.id}
                type="button"
                onClick={() => onUpdateProfile({ displayTheme: theme.id })}
                className={`min-h-[46px] rounded-2xl border text-xs sm:text-sm font-bold cursor-pointer ${
                  profile.displayTheme === theme.id
                    ? 'bg-[var(--mdk-accent-soft)] border-[var(--mdk-accent)] text-[var(--mdk-ink)]'
                    : 'bg-[var(--mdk-canvas)] border-[var(--mdk-border)] text-[var(--mdk-ink-muted)]'
                }`}
              >
                {theme.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-sm font-bold text-[var(--mdk-ink)]">
            طريقة تقديم المحتوى المفضلة
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(
              [
                { id: 'audio', label: 'الصوت' },
                { id: 'visual', label: 'الصور' },
                { id: 'text', label: 'النصوص' },
                { id: 'tactile', label: 'التفاعل باللمس' },
              ] as { id: Modality; label: string }[]
            ).map((mod) => {
              const active = profile.preferredModalities.includes(mod.id);
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => toggleModality(mod.id)}
                  className={`min-h-[44px] rounded-xl border text-xs font-bold cursor-pointer ${
                    active
                      ? 'bg-[var(--mdk-accent-soft)] border-[var(--mdk-accent)] text-[var(--mdk-ink)]'
                      : 'bg-[var(--mdk-canvas)] border-[var(--mdk-border)] text-[var(--mdk-ink-muted)]'
                  }`}
                >
                  {mod.label} {active ? '✓' : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* Speech rate & SFX */}
        <div className="space-y-3 pt-2 border-t border-[var(--mdk-border)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-[var(--mdk-ink)]">سرعة النطق العربي</span>
            <button
              type="button"
              onClick={() =>
                speakArabic('مرحباً! هكذا سيكون صوتي أثناء التعلم في مدارك.', {
                  enabled: true,
                  rate: profile.speechRate,
                })
              }
              className="min-h-[38px] px-3 rounded-xl bg-[var(--mdk-sky-soft)] border border-[var(--mdk-sky-border)] text-xs font-bold text-[var(--mdk-ink)] flex items-center gap-1.5 cursor-pointer"
            >
              <Volume2 size={14} /> جرّب الصوت
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { rate: 0.65, label: 'بطيء وواضح' },
              { rate: 0.85, label: 'متوسط' },
              { rate: 1.05, label: 'سريع' },
            ].map((s) => (
              <button
                key={s.rate}
                type="button"
                onClick={() => onUpdateProfile({ speechRate: s.rate })}
                className={`min-h-[44px] rounded-xl border text-xs font-bold cursor-pointer ${
                  Math.abs(profile.speechRate - s.rate) < 0.05
                    ? 'bg-[var(--mdk-accent)] border-[var(--mdk-accent)] text-white'
                    : 'bg-[var(--mdk-canvas)] border-[var(--mdk-border)] text-[var(--mdk-ink)]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => onUpdateProfile({ voiceEnabled: !profile.voiceEnabled })}
              className={`min-h-[46px] rounded-xl border text-xs font-bold cursor-pointer ${
                profile.voiceEnabled
                  ? 'bg-[var(--mdk-accent-soft)] border-[var(--mdk-accent)] text-[var(--mdk-ink)]'
                  : 'bg-[var(--mdk-canvas)] border-[var(--mdk-border)] text-[var(--mdk-ink-muted)]'
              }`}
            >
              النطق الصوتي: {profile.voiceEnabled ? 'يعمل ✓' : 'موقوف'}
            </button>
            <button
              type="button"
              onClick={() => onUpdateProfile({ soundEffects: !profile.soundEffects })}
              className={`min-h-[46px] rounded-xl border text-xs font-bold cursor-pointer ${
                profile.soundEffects
                  ? 'bg-[var(--mdk-accent-soft)] border-[var(--mdk-accent)] text-[var(--mdk-ink)]'
                  : 'bg-[var(--mdk-canvas)] border-[var(--mdk-border)] text-[var(--mdk-ink-muted)]'
              }`}
            >
              المؤثرات اللطيفة: {profile.soundEffects ? 'تعمل ✓' : 'موقوفة'}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={notifySaved}
          className="w-full min-h-[50px] rounded-2xl bg-[var(--mdk-accent)] hover:bg-[var(--mdk-accent-hover)] text-white font-bold text-sm cursor-pointer transition-colors"
        >
          {savedToast ? 'تم حفظ الإعدادات بنجاح ✓' : 'حفظ التغييرات'}
        </button>
      </section>

      {/* 5. Privacy & Reset */}
      <section className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 space-y-3">
        <div className="flex items-start gap-3">
          <ShieldCheck size={22} className="text-[var(--mdk-accent)] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-bold text-sm text-[var(--mdk-ink)]">خصوصية الطفل أولاً</h3>
            <p className="text-xs text-[var(--mdk-ink-muted)] leading-relaxed">
              تُحفظ جميع بيانات الطفل وتقدمه محلياً على هذا الجهاز فقط. لا يستخدم مدارك الكاميرا أو الميكروفون، ولا يجمع بيانات شخصية، ولا يعرض أي إعلانات.
            </p>
          </div>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="min-h-[42px] px-4 rounded-xl border border-[var(--mdk-rose-border)] text-xs font-bold text-[#A84D4D] flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 size={14} /> إعادة ضبط البيانات المحلية
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#A84D4D]">هل أنت متأكد من مسح التقدم المحلي؟</span>
            <button
              type="button"
              onClick={() => {
                onResetAllData();
                setConfirmReset(false);
              }}
              className="min-h-[38px] px-4 rounded-xl bg-[#B85050] text-white text-xs font-bold cursor-pointer"
            >
              نعم، امسح
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="min-h-[38px] px-4 rounded-xl border border-[var(--mdk-border)] text-xs font-bold cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

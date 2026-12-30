import { useState } from 'react';
import { Lock, ShieldCheck, Unlock } from 'lucide-react';
import { WORLDS } from '../data/worldsData';
import { formatSwitchReasonArabic } from '../engine/adaptiveActivityEngine';
import { loadActivityResults } from '../services/activityResultService';
import type { ChildProfile, MadarekStoreStats } from '../types/madarek';

interface ParentDashboardScreenProps {
  profile: ChildProfile;
  stats: MadarekStoreStats;
}

export function ParentDashboardScreen({ profile, stats }: ParentDashboardScreenProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');

  if (!unlocked) {
    return (
      <div className="max-w-md mx-auto py-8">
        <div className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-6 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#EDF4F8] flex items-center justify-center mx-auto">
            <Lock size={28} className="text-[#4A7C9D]" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-[var(--mdk-ink)]">
            منطقة ولي الأمر والمعلم
          </h1>
          <p className="text-sm text-[var(--mdk-ink-muted)] leading-relaxed">
            تقارير التقدم محفوظة هنا حتى لا تسبب للطفل أي ضغط أو مقارنة. للمتابعة، أجب عن السؤال البسيط:
          </p>
          <div className="font-display text-2xl font-extrabold text-[var(--mdk-ink)] py-1 tabular-nums">
            6 + 4 = ؟
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (answer.trim() === '10' || answer.trim() === '١٠') {
                setUnlocked(true);
                setError('');
              } else {
                setError('يرجى كتابة الرقم الصحيح (10)');
              }
            }}
            className="space-y-3"
          >
            <input
              type="text"
              inputMode="numeric"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="اكتب الإجابة هنا"
              className="w-full min-h-[48px] text-center text-lg font-bold rounded-2xl bg-[var(--mdk-canvas)] border border-[var(--mdk-border)] outline-none focus:border-[var(--mdk-accent)]"
            />
            {error && <p className="text-xs font-bold text-[#A84D4D]">{error}</p>}
            <button
              type="submit"
              className="w-full min-h-[50px] rounded-2xl bg-[var(--mdk-accent)] hover:bg-[var(--mdk-accent-hover)] text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Unlock size={17} />
              <span>دخول إلى التقارير</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const skillList = Object.values(stats.skills);
  const masteredSkills = skillList.filter((s) => s.attempts >= 2 && s.correct / s.attempts >= 0.75);
  const needsPractice = skillList.filter((s) => s.attempts >= 2 && s.correct / s.attempts < 0.75);

  const modalityTotal = Math.max(
    1,
    stats.modalityScore.audio + stats.modalityScore.visual + stats.modalityScore.tactile
  );
  const preferredMode =
    stats.modalityScore.audio >= stats.modalityScore.visual &&
    stats.modalityScore.audio >= stats.modalityScore.tactile
      ? 'الأنشطة الصوتية'
      : stats.modalityScore.visual >= stats.modalityScore.tactile
        ? 'الأنشطة البصرية'
        : 'التفاعل باللمس واللعب';

  const maxDaily = Math.max(3, ...stats.dailyLogs.map((l) => l.activitiesCount));
  const hintTotal = Math.max(
    1,
    Object.values(stats.hintStageCounts).reduce((a, b) => a + b, 0)
  );

  return (
    <div className="space-y-6 pb-10">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-extrabold text-[var(--mdk-ink)]">
            لوحة متابعة ولي الأمر والمعلم
          </h1>
          <p className="text-sm text-[var(--mdk-ink-muted)]">
            ملخص تطور «{profile.name}» ({profile.age} سنوات) — نتابع النمو الفردي بدون مقارنة أو ضغط.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setUnlocked(false)}
          className="min-h-[42px] px-4 rounded-xl border border-[var(--mdk-border)] bg-[var(--mdk-surface)] text-xs font-bold text-[var(--mdk-ink)] flex items-center gap-1.5 cursor-pointer"
        >
          <Lock size={14} /> قفل اللوحة
        </button>
      </header>

      {/* Top KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 space-y-1">
          <div className="text-xs text-[var(--mdk-ink-muted)]">الأنشطة المكتملة</div>
          <div className="font-display text-3xl font-extrabold text-[var(--mdk-ink)] tabular-nums">
            {stats.totalActivitiesCompleted}
          </div>
        </div>
        <div className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 space-y-1">
          <div className="text-xs text-[var(--mdk-ink-muted)]">الإجابات الصحيحة</div>
          <div className="font-display text-3xl font-extrabold text-[#4F7E5B] tabular-nums">
            {stats.totalCorrect}
          </div>
        </div>
        <div className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 space-y-1">
          <div className="text-xs text-[var(--mdk-ink-muted)]">طلبات التلميح</div>
          <div className="font-display text-3xl font-extrabold text-[#C9962B] tabular-nums">
            {stats.totalHintsUsed}
          </div>
        </div>
        <div className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 space-y-1">
          <div className="text-xs text-[var(--mdk-ink-muted)]">الأسلوب الأكثر تفاعلاً</div>
          <div className="font-display text-lg font-extrabold text-[var(--mdk-ink)] leading-snug pt-1">
            {preferredMode}
          </div>
        </div>
      </div>

      {/* Progress per world */}
      <section className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-[var(--mdk-ink)]">
          نسبة التقدم في كل عالم
        </h2>
        <div className="space-y-3">
          {WORLDS.map((w) => {
            const pct = stats.worldProgress[w.id] || 0;
            return (
              <div key={w.id} className="space-y-1">
                <div className="flex items-center justify-between text-sm font-medium text-[var(--mdk-ink)]">
                  <span>
                    {w.emoji} {w.title}
                  </span>
                  <span className="tabular-nums font-bold">{pct}%</span>
                </div>
                <div className="w-full h-3 rounded-full bg-[var(--mdk-surface-soft)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, backgroundColor: w.accentColor }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Skills Mastered vs Need Practice */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="rounded-3xl bg-[#EEF4EF] border border-[#C7D9CD] p-5 space-y-3">
          <h2 className="font-display text-lg font-bold text-[var(--mdk-ink)]">
            المهارات التي أتقنها الطفل
          </h2>
          {masteredSkills.length === 0 ? (
            <p className="text-xs text-[var(--mdk-ink-muted)]">
              ستظهر هنا المهارات المتقنة بعد إتمام بعض الأنشطة.
            </p>
          ) : (
            <ul className="space-y-2">
              {masteredSkills.map((s) => (
                <li
                  key={s.skillKey}
                  className="flex items-center justify-between rounded-xl bg-white/80 px-3.5 py-2.5 text-sm font-medium text-[var(--mdk-ink)]"
                >
                  <span>{s.skillLabel}</span>
                  <span className="tabular-nums text-xs font-bold text-[#4F7E5B]">
                    {Math.round((s.correct / s.attempts) * 100)}%
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-3xl bg-[#FDF2EB] border border-[#ECD7C6] p-5 space-y-3">
          <h2 className="font-display text-lg font-bold text-[var(--mdk-ink)]">
            مهارات تستفيد من تدريب إضافي
          </h2>
          {needsPractice.length === 0 ? (
            <p className="text-xs text-[var(--mdk-ink-muted)]">
              رائع! لا توجد مهارات متعثرة حالياً.
            </p>
          ) : (
            <ul className="space-y-2">
              {needsPractice.map((s) => (
                <li
                  key={s.skillKey}
                  className="flex items-center justify-between rounded-xl bg-white/80 px-3.5 py-2.5 text-sm font-medium text-[var(--mdk-ink)]"
                >
                  <span>{s.skillLabel}</span>
                  <span className="tabular-nums text-xs font-bold text-[#C97B4A]">
                    {s.correct}/{s.attempts}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* 7-day trend & Hint responsiveness */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 space-y-4">
          <h2 className="font-display text-lg font-bold text-[var(--mdk-ink)]">
            تطور النشاط خلال آخر 7 أيام
          </h2>
          <div className="h-44 flex items-end justify-between gap-2 pt-4">
            {stats.dailyLogs.map((log) => {
              const heightPct = Math.round((log.activitiesCount / maxDaily) * 100);
              const dayLabel = log.dateKey.slice(5);
              return (
                <div key={log.dateKey} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-xs font-bold text-[var(--mdk-ink)] tabular-nums">
                    {log.activitiesCount}
                  </span>
                  <div className="w-full max-w-[34px] rounded-t-xl bg-[var(--mdk-surface-soft)] h-28 flex items-end overflow-hidden">
                    <div
                      className="w-full rounded-t-xl bg-[var(--mdk-accent)] transition-all"
                      style={{ height: `${Math.max(log.activitiesCount > 0 ? 14 : 4, heightPct)}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-[var(--mdk-ink-muted)] tabular-nums">
                    {dayLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 space-y-4">
          <h2 className="font-display text-lg font-bold text-[var(--mdk-ink)]">
            الاستجابة لمراحل التلميح التكيفي
          </h2>
          <div className="space-y-2.5">
            {[1, 2, 3, 4, 5].map((stage) => {
              const cnt = stats.hintStageCounts[stage] || 0;
              const pct = Math.round((cnt / hintTotal) * 100);
              const labels: Record<number, string> = {
                1: 'مرحلة 1 (استجابة مباشرة)',
                2: 'مرحلة 2 (شرح أبطأ)',
                3: 'مرحلة 3 (تلميح بصري)',
                4: 'مرحلة 4 (تقليل الاختيارات)',
                5: 'مرحلة 5 (مثال محلول)',
              };
              return (
                <div key={stage} className="space-y-1">
                  <div className="flex justify-between text-xs text-[var(--mdk-ink)]">
                    <span>{labels[stage]}</span>
                    <span className="tabular-nums font-bold">{cnt}</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[var(--mdk-surface-soft)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#4A7C9D]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-[var(--mdk-border)] flex flex-wrap gap-4 text-xs text-[var(--mdk-ink-muted)] tabular-nums">
            <span>سمعي: {Math.round((stats.modalityScore.audio / modalityTotal) * 100)}%</span>
            <span>بصري: {Math.round((stats.modalityScore.visual / modalityTotal) * 100)}%</span>
            <span>لمسي تفاعلي: {Math.round((stats.modalityScore.tactile / modalityTotal) * 100)}%</span>
          </div>
        </section>
      </div>

      {/* Saved Activity Results Handoff Log (Programmer 2 -> Programmer 3 / Supabase schema) */}
      <section className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 sm:p-6 space-y-3">
        <div className="space-y-0.5">
          <h2 className="font-display text-lg font-bold text-[var(--mdk-ink)]">
            سجل أنشطة التكيّف (العد بالتفاحات ← السحب والإفلات)
          </h2>
          <p className="text-xs text-[var(--mdk-ink-muted)]">
            يعرض المحاولات الفعلية ووقت الاستجابة وسبب التحويل بين الشاشتين 5 و6 (جاهز للربط بجدول activity_results في Supabase).
          </p>
        </div>

        {(() => {
          const results = loadActivityResults();
          if (results.length === 0) {
            return (
              <p className="text-xs text-[var(--mdk-ink-muted)] py-2">
                لم يتم تسجيل نتائج من نشاط العد بالتفاحات بعد — جرّب النشاط من الرئيسية لتظهر السجلات هنا.
              </p>
            );
          }
          return (
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[var(--mdk-border)] text-[var(--mdk-ink-muted)]">
                    <th className="py-2.5 pl-3 font-bold">الرقم</th>
                    <th className="py-2.5 pl-3 font-bold">الطريقة المستخدمة</th>
                    <th className="py-2.5 pl-3 font-bold">سبب التحويل</th>
                    <th className="py-2.5 pl-3 font-bold">المحاولات</th>
                    <th className="py-2.5 pl-3 font-bold">الوقت</th>
                  </tr>
                </thead>
                <tbody>
                  {results.slice(0, 8).map((r) => (
                    <tr key={r.activity_id} className="border-b border-[var(--mdk-border)]/60">
                      <td className="py-2.5 pl-3 font-bold tabular-nums">{r.target_number}</td>
                      <td className="py-2.5 pl-3">
                        {r.final_mode === 'drag_and_drop'
                          ? 'عد بصري ← سحب وإفلات'
                          : 'عد بصري فقط'}
                      </td>
                      <td className="py-2.5 pl-3">{formatSwitchReasonArabic(r.switch_reason)}</td>
                      <td className="py-2.5 pl-3 tabular-nums">{r.attempts_count}</td>
                      <td className="py-2.5 pl-3 tabular-nums">
                        {Math.round(r.response_time_ms / 1000)} ث
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })()}
      </section>

      {/* Privacy Notice */}
      <div className="rounded-2xl bg-[var(--mdk-sky-soft)] border border-[var(--mdk-sky-border)] p-4 flex items-center gap-3 text-xs text-[var(--mdk-ink)]">
        <ShieldCheck size={20} className="text-[#4A7C9D] shrink-0" />
        <span>
          تُحفظ هذه البيانات محلياً على جهازك فقط لحماية خصوصية الطفل — بدون كاميرا أو ميكروفون أو تسجيلات صوتية.
        </span>
      </div>
    </div>
  );
}

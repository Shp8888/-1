import { useState } from 'react';
import { CheckCircle2, Droplets, RotateCcw, Sun, Volume2 } from 'lucide-react';
import type { ChildProfile } from '../types/madarek';
import { playSfx, speakArabic } from '../utils/audio';

interface InteractiveScienceLabProps {
  profile: ChildProfile;
  onCompleteExperiment: () => void;
}

type ExperimentId = 'plant' | 'water' | 'mix';

const MIX_RESULTS: Record<string, { name: string; hex: string; desc: string }> = {
  'blue+yellow': { name: 'أخضر', hex: '#5E9C67', desc: 'الأزرق مع الأصفر يصنعان اللون الأخضر مثل أوراق الشجر!' },
  'red+yellow': { name: 'برتقالي', hex: '#E68A3E', desc: 'الأحمر مع الأصفر يصنعان اللون البرتقالي الدافئ!' },
  'blue+red': { name: 'بنفسجي', hex: '#8367A8', desc: 'الأحمر مع الأزرق يصنعان اللون البنفسجي الجميل!' },
  'red+white': { name: 'وردي', hex: '#E28AA5', desc: 'الأحمر مع الأبيض يصنعان اللون الوردي اللطيف!' },
  'blue+white': { name: 'سماوي', hex: '#6FB7D6', desc: 'الأزرق مع الأبيض يصنعان لون السماء الصافية!' },
};

const PRIMARY_DROPS = [
  { id: 'red', name: 'أحمر', hex: '#D9534F' },
  { id: 'blue', name: 'أزرق', hex: '#3B7EB5' },
  { id: 'yellow', name: 'أصفر', hex: '#F0C040' },
  { id: 'white', name: 'أبيض', hex: '#F4F4F4' },
];

export function InteractiveScienceLab({
  profile,
  onCompleteExperiment,
}: InteractiveScienceLabProps) {
  const [active, setActive] = useState<ExperimentId>('plant');
  const [doneExperiments, setDoneExperiments] = useState<string[]>([]);

  // Plant experiment state
  const [water, setWater] = useState(0);
  const [sun, setSun] = useState(0);
  const [soil, setSoil] = useState(false);

  // Water cycle state
  const [heat, setHeat] = useState(1); // 0 cool, 1 warm, 2 hot
  const [cloudFull, setCloudFull] = useState(false);

  // Color mix state
  const [selectedDrops, setSelectedDrops] = useState<string[]>([]);

  const markDone = (id: string, spoken: string) => {
    playSfx('correct', profile.soundEffects, profile.sensoryFlags.loudSounds);
    speakArabic(spoken, { enabled: profile.voiceEnabled, rate: profile.speechRate });
    if (!doneExperiments.includes(id)) {
      setDoneExperiments((prev) => [...prev, id]);
      onCompleteExperiment();
    }
  };

  // Plant growth stage 0..3
  const plantStage =
    !soil ? 0 : water >= 2 && sun >= 2 ? 3 : water >= 1 && sun >= 1 ? 2 : 1;

  const mixKey = selectedDrops.length === 2 ? [...selectedDrops].sort().join('+') : '';
  const mixResult = mixKey ? MIX_RESULTS[mixKey] : null;

  const toggleDrop = (id: string) => {
    playSfx('tap', profile.soundEffects, profile.sensoryFlags.loudSounds);
    if (selectedDrops.includes(id)) {
      setSelectedDrops(selectedDrops.filter((d) => d !== id));
    } else if (selectedDrops.length < 2) {
      const next = [...selectedDrops, id];
      setSelectedDrops(next);
      const key = next.length === 2 ? [...next].sort().join('+') : '';
      if (key && MIX_RESULTS[key]) {
        markDone('mix', `مذهل! ${MIX_RESULTS[key].desc}`);
      }
    } else {
      setSelectedDrops([id]);
    }
  };

  return (
    <div className="space-y-5">
      {/* Experiment Selector */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'plant' as ExperimentId, label: '🌱 زراعة البذرة' },
          { id: 'water' as ExperimentId, label: '💧 دورة الماء' },
          { id: 'mix' as ExperimentId, label: '🧪 مزج الألوان' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActive(tab.id);
              playSfx('tap', profile.soundEffects, profile.sensoryFlags.loudSounds);
            }}
            className={`min-h-[46px] px-5 rounded-2xl border text-sm font-bold transition-colors cursor-pointer ${
              active === tab.id
                ? 'bg-[var(--mdk-accent)] border-[var(--mdk-accent)] text-white'
                : 'bg-[var(--mdk-surface)] border-[var(--mdk-border)] text-[var(--mdk-ink)] hover:bg-[var(--mdk-surface-soft)]'
            }`}
          >
            {tab.label}
            {doneExperiments.includes(tab.id) ? ' ✓' : ''}
          </button>
        ))}
      </div>

      {/* Experiment 1: Plant Growth */}
      {active === 'plant' && (
        <div className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 sm:p-7 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="rounded-2xl bg-[#EEF4EF] border border-[#C7D9CD] p-6 flex flex-col items-center justify-center min-h-[260px]">
            <svg width="210" height="210" viewBox="0 0 210 210" aria-label="تجربة نمو النبات">
              {/* Sun */}
              <circle
                cx="168"
                cy="42"
                r={14 + sun * 5}
                fill={sun === 0 ? '#E0E5E9' : sun === 1 ? '#FFE082' : '#FFD166'}
              />
              {/* Sky cloud */}
              {water > 0 && (
                <g opacity={water >= 2 ? 1 : 0.65}>
                  <circle cx="52" cy="46" r="16" fill="#C9DCE7" />
                  <circle cx="70" cy="42" r="20" fill="#DCEAF4" />
                  <circle cx="90" cy="48" r="14" fill="#C9DCE7" />
                  {water >= 1 && <line x1="60" y1="68" x2="56" y2="84" stroke="#4A7C9D" strokeWidth="3" strokeLinecap="round" />}
                  {water >= 2 && <line x1="78" y1="68" x2="74" y2="88" stroke="#4A7C9D" strokeWidth="3" strokeLinecap="round" />}
                </g>
              )}
              {/* Pot */}
              <polygon points="62,152 148,152 138,196 72,196" fill="#C97B4A" stroke="#9D5A31" strokeWidth="3" />
              <rect x="56" y="142" width="98" height="14" rx="5" fill="#D98F60" stroke="#9D5A31" strokeWidth="3" />
              {/* Soil */}
              {soil && <ellipse cx="105" cy="144" rx="40" ry="8" fill="#6E4F3A" />}
              {/* Seed / Sprout / Stem / Flower */}
              {plantStage === 1 && <circle cx="105" cy="140" r="6" fill="#D9B382" />}
              {plantStage >= 2 && (
                <>
                  <path
                    d={plantStage === 3 ? 'M105 142 Q102 108 105 74' : 'M105 142 Q103 125 105 112'}
                    stroke="#4F7E5B"
                    strokeWidth="7"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <ellipse cx="88" cy={plantStage === 3 ? 114 : 124} rx="16" ry="8" transform="rotate(-25 88 114)" fill="#78B87E" />
                  <ellipse cx="122" cy={plantStage === 3 ? 108 : 122} rx="16" ry="8" transform="rotate(25 122 108)" fill="#5E9E6E" />
                </>
              )}
              {plantStage === 3 && (
                <g transform="translate(105, 68)">
                  {[0, 60, 120, 180, 240, 300].map((a) => (
                    <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 16} cy={Math.sin((a * Math.PI) / 180) * 16} r="10" fill="#F28482" />
                  ))}
                  <circle cx="0" cy="0" r="10" fill="#FFD166" />
                </g>
              )}
            </svg>
            <div className="text-sm font-bold text-[var(--mdk-ink)] mt-2">
              {plantStage === 0 && 'ابدأ بوضع التربة والبذرة'}
              {plantStage === 1 && 'وضعت البذرة! أضف الماء والشمس'}
              {plantStage === 2 && 'رائع! بدأ البرعم الأخضر بالنمو'}
              {plantStage === 3 && 'أحسنت! نبتت زهرة جميلة وكاملة!'}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-display text-2xl font-bold text-[var(--mdk-ink)]">
              تجربة زراعة البذرة
            </h3>
            <p className="text-sm text-[var(--mdk-ink-muted)] leading-relaxed">
              جرّب توفير ما يحتاجه النبات لتلاحظ كيف يتحول من بذرة صغيرة إلى زهرة متفتحة!
            </p>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  setSoil(true);
                  playSfx('tap', profile.soundEffects, profile.sensoryFlags.loudSounds);
                }}
                className={`w-full min-h-[50px] px-4 rounded-2xl border flex items-center justify-between font-bold text-sm cursor-pointer ${
                  soil
                    ? 'bg-[#EEF4EF] border-[#5E7F69] text-[var(--mdk-ink)]'
                    : 'bg-[var(--mdk-surface)] border-[var(--mdk-border)] text-[var(--mdk-ink)]'
                }`}
              >
                <span>1. ضع التربة والبذرة</span>
                <span>{soil ? 'تم ✓' : 'المس'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const nextW = Math.min(2, water + 1);
                  setWater(nextW);
                  if (soil && nextW >= 2 && sun >= 2) {
                    markDone('plant', 'رائع! نبتت الزهرة بفضل التربة والماء وضوء الشمس.');
                  } else {
                    playSfx('tap', profile.soundEffects, profile.sensoryFlags.loudSounds);
                  }
                }}
                className="w-full min-h-[50px] px-4 rounded-2xl border bg-[#EDF4F8] border-[#C9DCE7] flex items-center justify-between font-bold text-sm text-[var(--mdk-ink)] cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Droplets size={18} className="text-[#4A7C9D]" />
                  <span>2. اسقِ النبات بالماء</span>
                </span>
                <span className="tabular-nums">{water} / 2</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const nextS = Math.min(2, sun + 1);
                  setSun(nextS);
                  if (soil && water >= 2 && nextS >= 2) {
                    markDone('plant', 'رائع! نبتت الزهرة بفضل التربة والماء وضوء الشمس.');
                  } else {
                    playSfx('tap', profile.soundEffects, profile.sensoryFlags.loudSounds);
                  }
                }}
                className="w-full min-h-[50px] px-4 rounded-2xl border bg-[#FBF6E6] border-[#E8D8A9] flex items-center justify-between font-bold text-sm text-[var(--mdk-ink)] cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Sun size={18} className="text-[#C9962B]" />
                  <span>3. أضف ضوء الشمس</span>
                </span>
                <span className="tabular-nums">{sun} / 2</span>
              </button>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setSoil(false);
                  setWater(0);
                  setSun(0);
                }}
                className="min-h-[44px] px-4 rounded-xl border border-[var(--mdk-border)] text-xs font-medium text-[var(--mdk-ink-muted)] flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw size={14} />
                <span>إعادة التجربة</span>
              </button>
              {plantStage === 3 && (
                <span className="text-xs font-bold text-[var(--mdk-accent)] flex items-center gap-1">
                  <CheckCircle2 size={15} /> +3 نجوم لاكتشافك!
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Experiment 2: Water Cycle */}
      {active === 'water' && (
        <div className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 sm:p-7 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="rounded-2xl bg-[#EDF4F8] border border-[#C9DCE7] p-6 flex flex-col items-center justify-center min-h-[260px]">
            <svg width="240" height="200" viewBox="0 0 240 200" aria-label="تجربة دورة الماء">
              {/* Sun */}
              <circle cx="195" cy="40" r={16 + heat * 4} fill={heat === 0 ? '#CFD8DC' : heat === 1 ? '#FFE082' : '#FFB703'} />
              {/* Cloud */}
              <g>
                <circle cx="62" cy="52" r="20" fill={cloudFull ? '#8DA9C4' : '#E2EDF5'} />
                <circle cx="88" cy="44" r="25" fill={cloudFull ? '#7798B8' : '#ECF4F9'} />
                <circle cx="114" cy="54" r="19" fill={cloudFull ? '#8DA9C4' : '#E2EDF5'} />
              </g>
              {/* Evaporation arrows */}
              {heat >= 1 && (
                <g stroke="#4A7C9D" strokeWidth="3" strokeDasharray="5 4" fill="none">
                  <path d="M168 145 L168 92" />
                  {heat === 2 && <path d="M188 145 L188 84" />}
                </g>
              )}
              {/* Rain */}
              {cloudFull && (
                <g stroke="#3B7EB5" strokeWidth="3.5" strokeLinecap="round">
                  <line x1="68" y1="84" x2="62" y2="112" />
                  <line x1="90" y1="88" x2="84" y2="118" />
                  <line x1="112" y1="84" x2="106" y2="112" />
                  <line x1="76" y1="122" x2="70" y2="146" />
                </g>
              )}
              {/* Sea */}
              <path d="M0 155 Q40 144 80 155 T160 155 T240 155 L240 200 L0 200 Z" fill="#5FA8D3" />
              {/* Hill */}
              <path d="M0 165 Q30 120 75 165 Z" fill="#78B87E" />
            </svg>
            <div className="text-sm font-bold text-[var(--mdk-ink)] text-center mt-1">
              {cloudFull
                ? 'هطول المطر! تعود القطرات للأرض والبحر'
                : heat === 2
                  ? 'تبخر قوي! يصعد البخار نحو السماء ليصنع غيوماً'
                  : heat === 1
                    ? 'شمس دافئة: يبدأ الماء بالتبخر بلطف'
                    : 'جو بارد: البخار يبرد ويتجمع داخل الغيمة'}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-display text-2xl font-bold text-[var(--mdk-ink)]">
              تجربة دورة الماء
            </h3>
            <p className="text-sm text-[var(--mdk-ink-muted)] leading-relaxed">
              تحكّم في حرارة الشمس وحالة الغيوم لتشاهد كيف يعود المطر إلى البحار من جديد!
            </p>
            <div className="space-y-3">
              <div className="text-xs font-bold text-[var(--mdk-ink)]">حرارة الشمس:</div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { v: 0, label: 'بارد' },
                  { v: 1, label: 'دافئ' },
                  { v: 2, label: 'حار' },
                ].map((opt) => (
                  <button
                    key={opt.v}
                    type="button"
                    onClick={() => {
                      setHeat(opt.v);
                      playSfx('tap', profile.soundEffects, profile.sensoryFlags.loudSounds);
                      speakArabic(
                        opt.v === 2
                          ? 'الشمس تدفئ البحر فيتبخر الماء ويصعد للسماء.'
                          : opt.v === 0
                            ? 'عندما يبرد البخار يتكاثف ليكوّن الغيوم.'
                            : 'الجو دافئ ولطيف.',
                        { enabled: profile.voiceEnabled, rate: profile.speechRate }
                      );
                    }}
                    className={`min-h-[46px] rounded-xl border text-sm font-bold cursor-pointer ${
                      heat === opt.v
                        ? 'bg-[#FBF6E6] border-[#C9962B] text-[var(--mdk-ink)]'
                        : 'bg-[var(--mdk-surface)] border-[var(--mdk-border)] text-[var(--mdk-ink-muted)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  const next = !cloudFull;
                  setCloudFull(next);
                  if (next) {
                    markDone('water', 'رائع! هطل المطر ليروي الأرض ويعود إلى البحر.');
                  }
                }}
                className="w-full min-h-[50px] rounded-2xl bg-[var(--mdk-accent)] hover:bg-[var(--mdk-accent-hover)] text-white font-bold text-sm cursor-pointer transition-colors"
              >
                {cloudFull ? 'إيقاف المطر وتجربة من جديد' : '🌧️ اجعل الغيمة تمطر الآن!'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Experiment 3: Color Mixing */}
      {active === 'mix' && (
        <div className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 sm:p-7 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="rounded-2xl bg-[var(--mdk-surface-soft)] border border-[var(--mdk-border)] p-6 flex flex-col items-center justify-center min-h-[260px] gap-4">
            <div
              className="w-32 h-32 rounded-3xl border-4 border-[var(--mdk-ink)]/20 transition-colors duration-300 flex items-center justify-center text-white font-display font-bold text-xl"
              style={{
                backgroundColor: mixResult
                  ? mixResult.hex
                  : selectedDrops.length === 1
                    ? PRIMARY_DROPS.find((d) => d.id === selectedDrops[0])?.hex
                    : '#E8E4DC',
                color: mixResult || selectedDrops.length === 1 ? '#1D3557' : '#6A7B8C',
              }}
            >
              {mixResult ? mixResult.name : selectedDrops.length === 0 ? '؟' : '+'}
            </div>
            <p className="text-sm font-medium text-[var(--mdk-ink)] text-center max-w-xs">
              {mixResult
                ? mixResult.desc
                : selectedDrops.length === 1
                  ? 'اختر لوناً ثانياً لتمزجهما معاً!'
                  : 'اختر لونين من اليسار لتصنع لوناً جديداً.'}
            </p>
            {mixResult && (
              <button
                type="button"
                onClick={() =>
                  speakArabic(mixResult.desc, { enabled: profile.voiceEnabled, rate: profile.speechRate })
                }
                className="min-h-[40px] px-4 rounded-xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 size={15} /> اسمع النتيجة
              </button>
            )}
          </div>

          <div className="space-y-4">
            <h3 className="font-display text-2xl font-bold text-[var(--mdk-ink)]">
              مختبر مزج الألوان
            </h3>
            <p className="text-sm text-[var(--mdk-ink-muted)]">
              اضغط على لونين معاً: مثلاً (أحمر + أصفر) أو (أزرق + أصفر) أو (أحمر + أزرق)!
            </p>
            <div className="grid grid-cols-2 gap-3">
              {PRIMARY_DROPS.map((drop) => {
                const picked = selectedDrops.includes(drop.id);
                return (
                  <button
                    key={drop.id}
                    type="button"
                    onClick={() => toggleDrop(drop.id)}
                    className={`min-h-[58px] px-4 rounded-2xl border-2 flex items-center gap-3 font-bold text-sm transition cursor-pointer ${
                      picked
                        ? 'border-[var(--mdk-accent)] bg-[var(--mdk-accent-soft)]'
                        : 'border-[var(--mdk-border)] bg-[var(--mdk-surface)]'
                    }`}
                  >
                    <span
                      className="w-8 h-8 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: drop.hex }}
                    />
                    <span className="text-[var(--mdk-ink)]">{drop.name}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setSelectedDrops([])}
              className="min-h-[42px] px-4 rounded-xl border border-[var(--mdk-border)] text-xs font-medium text-[var(--mdk-ink-muted)] flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw size={14} /> إفراغ الكأس
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

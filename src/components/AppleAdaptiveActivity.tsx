import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ComponentRef } from 'react';
import { AppState, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ActivityPresentationMode, ActivityResultRecord, AdaptiveSwitchReason } from '../contracts/teamContracts';
import { numberToArabicWord } from '../data/worldsData';
import { evaluateAdaptiveTransition, formatSwitchReasonArabic, RESPONSE_DELAY_THRESHOLDS_SEC } from '../engine/adaptiveActivityEngine';
import { summarizeSession, TARGET_SEQUENCE, type SessionSummary } from '../engine/sessionSummary';
import type { ChildProfile } from '../types/madarek';
import { speakArabic, stopSpeaking } from '../utils/speech';
import { useSoundEffects } from '../utils/sfx';
import { Mascot } from './Mascot';
import { AppleSvg } from './AppleSvg';
import { DraggableApple } from './DraggableApple';

interface AppleAdaptiveActivityProps {
  profile: ChildProfile;
  childId?: string;
  paused?: boolean;
  onExit: () => void;
  onOpenBreak: () => void;
  onResultSaved: (record: ActivityResultRecord) => void;
  onSessionComplete: (summary: SessionSummary, records: ActivityResultRecord[]) => void;
}

function generateOptions(target: number): number[] {
  const set = new Set<number>([target]);
  for (const value of [target - 1, target + 1, target + 2, target - 2, 2, 3, 4, 5, 6, 7]) {
    if (set.size >= 4) break;
    if (value >= 1 && value <= 9) set.add(value);
  }
  return Array.from(set).sort((a, b) => a - b);
}

export function AppleAdaptiveActivity(props: AppleAdaptiveActivityProps) {
  const [questionIdx, setQuestionIdx] = useState(0);
  const records = useRef<ActivityResultRecord[]>([]);
  const advancedQuestion = useRef(-1);
  const onResultSaved = (record: ActivityResultRecord) => {
    if (!records.current.some(item => item.activity_id === record.activity_id)) {
      records.current = [...records.current, record];
      props.onResultSaved(record);
    }
  };
  const next = () => {
    if (advancedQuestion.current === questionIdx || records.current.length !== questionIdx + 1) return;
    advancedQuestion.current = questionIdx;
    stopSpeaking();
    if (questionIdx + 1 >= TARGET_SEQUENCE.length) {
      props.onSessionComplete(summarizeSession(records.current), [...records.current]);
    } else {
      setQuestionIdx(i => i + 1);
    }
  };
  return <Question key={questionIdx} {...props} onResultSaved={onResultSaved} questionIdx={questionIdx} onNext={next} />;
}

function Question({ profile, childId = 'child-local', paused = false, onExit, onOpenBreak, onResultSaved, questionIdx, onNext }: AppleAdaptiveActivityProps & {
  questionIdx: number;
  onNext: () => void;
}) {
  const targetNumber = TARGET_SEQUENCE[questionIdx];
  const options = generateOptions(targetNumber);
  const poolCount = Math.min(8, targetNumber + 2);
  const [mode, setMode] = useState<ActivityPresentationMode>('visual_counting');
  const [switchReason, setSwitchReason] = useState<AdaptiveSwitchReason>(null);
  const [switchNotice, setSwitchNotice] = useState('');
  const switchedRef = useRef(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [foreground, setForeground] = useState(AppState.currentState !== 'background' && AppState.currentState !== 'inactive');
  const activeMs = useRef(0);
  const lastStarted = useRef<number | null>(null);
  const [countedIndices, setCountedIndices] = useState<number[]>([]);
  const [wrongPickedOptions, setWrongPickedOptions] = useState<number[]>([]);
  const [basketIds, setBasketIds] = useState<number[]>([]);
  const [dragging, setDragging] = useState(false);
  const basketRef = useRef<ComponentRef<typeof View>>(null);
  const [feedback, setFeedback] = useState<{ kind: 'correct' | 'gentle'; text: string } | null>(null);
  const [savedRecord, setSavedRecord] = useState<ActivityResultRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const pendingRecord = useRef<ActivityResultRecord | null>(null);
  const savingLock = useRef(false);
  const alive = useRef(true);
  const blocked = saving || saveError || !!savedRecord || paused;
  const playSfx = useSoundEffects(profile.soundEffects, profile.sensoryFlags.loudSounds);

  const say = useCallback((message: string, slower = false) => {
    speakArabic(message, { enabled: profile.voiceEnabled, rate: profile.speechRate, slower });
  }, [profile.voiceEnabled, profile.speechRate]);
  const prompt = mode === 'visual_counting'
    ? 'عدّ التفاحات الموجودة أمامك، ثم اختر الرقم الصحيح.'
    : `اسحب ${numberToArabicWord(targetNumber)} تفاحات إلى داخل السلة.`;

  useEffect(() => {
    alive.current = true;
    say('عدّ التفاحات الموجودة أمامك، ثم اختر الرقم الصحيح.');
    return () => { alive.current = false; stopSpeaking(); };
  }, [say]);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', next => setForeground(next === 'active'));
    return () => subscription.remove();
  }, []);
  useEffect(() => {
    if (blocked || !foreground) {
      if (paused || !foreground) stopSpeaking();
      return;
    }
    lastStarted.current = Date.now();
    const tick = setInterval(() => {
      setElapsedSec(Math.floor((activeMs.current + Date.now() - (lastStarted.current ?? Date.now())) / 1000));
    }, 250);
    return () => {
      clearInterval(tick);
      if (lastStarted.current !== null) {
        activeMs.current += Date.now() - lastStarted.current;
        lastStarted.current = null;
      }
    };
  }, [blocked, foreground, paused]);

  const decision = useMemo(() => evaluateAdaptiveTransition({
    currentMode: mode,
    adaptiveEnabled: profile.adaptiveEnabled,
    responsePace: profile.responsePace,
    wrongAttempts, hintsUsed, elapsedSeconds: elapsedSec,
  }), [mode, profile.adaptiveEnabled, profile.responsePace, wrongAttempts, hintsUsed, elapsedSec]);

  const switchToBasket = useCallback((reason: AdaptiveSwitchReason, message: string) => {
    if (switchedRef.current || savingLock.current || pendingRecord.current) return;
    switchedRef.current = true;
    setMode('drag_and_drop');
    setSwitchReason(reason);
    setSwitchNotice(message);
    setFeedback(null);
    playSfx('hint');
    say(message, true);
  }, [playSfx, say]);

  useEffect(() => {
    if (!blocked && foreground && decision.shouldSwitchToDragAndDrop && decision.reason) {
      switchToBasket(decision.reason, decision.encouragingMessage);
    }
  }, [blocked, foreground, decision, switchToBasket]);

  function persist(record: ActivityResultRecord) {
    if (savingLock.current) return;
    savingLock.current = true;
    setSaving(true);
    setSaveError(false);
    try {
      if (!alive.current) return;
      onResultSaved(record);
      setSavedRecord(record);
      pendingRecord.current = null;
      playSfx('complete');
      say('أحسنت! تم تسجيل إجابتك.');
    } catch {
      if (alive.current) setSaveError(true);
    } finally {
      savingLock.current = false;
      if (alive.current) setSaving(false);
    }
  }

  function completeActivity(finalAttempts: number, finalWrong: number) {
    if (blocked || savingLock.current || pendingRecord.current) return;
    // Completion is called exclusively from answer button event handlers.
    // eslint-disable-next-line react-hooks/purity
    const activeTime = activeMs.current + (lastStarted.current === null ? 0 : Date.now() - lastStarted.current);
    const record: ActivityResultRecord = {
      // eslint-disable-next-line react-hooks/purity
      activity_id: `apple-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      child_id: childId,
      world_id: 'numbers',
      skill_key: 'numbers_apple_counting',
      skill_label: 'العد بالتفاحات والتكيّف التلقائي',
      target_number: targetNumber,
      initial_mode: 'visual_counting',
      final_mode: mode,
      display_modes_used: mode === 'visual_counting' ? ['visual_counting'] : ['visual_counting', 'drag_and_drop'],
      switched_automatically: switchReason !== null && switchReason !== 'manual_preview',
      switch_reason: switchReason,
      attempts_count: finalAttempts,
      wrong_attempts: finalWrong,
      correct_count: 1,
      hints_used: hintsUsed,
      response_time_ms: Math.max(0, activeTime),
      is_mastered: finalWrong === 0 && hintsUsed <= 1,
      completed_at: new Date().toISOString(),
    };
    pendingRecord.current = record;
    void persist(record);
  }

  function countApple(index: number) {
    if (blocked || countedIndices.includes(index)) return;
    const next = [...countedIndices, index];
    setCountedIndices(next);
    playSfx('tap'); say(numberToArabicWord(next.length));
  }

  function chooseNumber(num: number) {
    if (blocked || savingLock.current || pendingRecord.current) return;
    const attempts = totalAttempts + 1;
    setTotalAttempts(attempts);
    if (num === targetNumber) {
      setFeedback({ kind: 'correct', text: `رائع! يوجد ${targetNumber} تفاحات.` });
      completeActivity(attempts, wrongAttempts);
      return;
    }
    const wrong = wrongAttempts + 1;
    setWrongAttempts(wrong);
    setWrongPickedOptions(previous => previous.includes(num) ? previous : [...previous, num]);
    playSfx('gentleTry');
    const nextDecision = evaluateAdaptiveTransition({
      currentMode: mode, adaptiveEnabled: profile.adaptiveEnabled,
      responsePace: profile.responsePace, wrongAttempts: wrong, hintsUsed, elapsedSeconds: elapsedSec,
    });
    if (nextDecision.shouldSwitchToDragAndDrop && nextDecision.reason) {
      switchToBasket(nextDecision.reason, nextDecision.encouragingMessage);
    } else {
      const message = 'محاولة جميلة! المس كل تفاحة لتعدّها بصوت واضح ثم جرّب مجدداً.';
      setFeedback({ kind: 'gentle', text: message }); say(message, true);
    }
  }

  function addApple(id: number) {
    if (blocked || basketIds.includes(id)) return;
    const next = [...basketIds, id];
    setBasketIds(next);
    setFeedback(null);
    playSfx('tap'); say(numberToArabicWord(next.length));
  }
  function removeApple(id: number) {
    if (blocked) return;
    setBasketIds(previous => previous.filter(value => value !== id));
    setFeedback(null); playSfx('tap');
  }
  function verifyBasket() {
    if (blocked || savingLock.current || pendingRecord.current) return;
    const attempts = totalAttempts + 1;
    setTotalAttempts(attempts);
    if (basketIds.length === targetNumber) {
      setFeedback({ kind: 'correct', text: `عمل رائع! وضعت ${targetNumber} تفاحات في السلة.` });
      completeActivity(attempts, wrongAttempts);
      return;
    }
    setWrongAttempts(previous => previous + 1);
    playSfx('gentleTry');
    const message = basketIds.length < targetNumber
      ? `في السلة ${basketIds.length} فقط. أضف ${targetNumber - basketIds.length} تفاحات أخرى.`
      : `زادت ${basketIds.length - targetNumber} تفاحات عن المطلوب. المس تفاحة من السلة لإرجاعها.`;
    setFeedback({ kind: 'gentle', text: message }); say(message, true);
  }

  function requestHelp() {
    if (blocked) return;
    const nextHints = hintsUsed + 1;
    setHintsUsed(nextHints); playSfx('hint');
    const nextDecision = evaluateAdaptiveTransition({
      currentMode: mode, adaptiveEnabled: profile.adaptiveEnabled,
      responsePace: profile.responsePace, wrongAttempts, hintsUsed: nextHints, elapsedSeconds: elapsedSec,
    });
    if (nextDecision.shouldSwitchToDragAndDrop && nextDecision.reason) {
      switchToBasket(nextDecision.reason, nextDecision.encouragingMessage);
      return;
    }
    const message = mode === 'visual_counting'
      ? 'المس كل تفاحة لتظهر أرقام العد، ثم اختر الرقم نفسه.'
      : `نريد ${numberToArabicWord(targetNumber)} تفاحات في السلة. لديك الآن ${numberToArabicWord(basketIds.length)}.`;
    setFeedback({ kind: 'gentle', text: message }); say(message, true);
  }

  const exit = () => { stopSpeaking(); onExit(); };
  const accent = profile.displayTheme === 'highContrast' ? '#1D4E3B' : '#5E7F69';
  const canvas = profile.displayTheme === 'highContrast' ? '#FFFFFF' : profile.displayTheme === 'calm' ? '#F3F1EC' : '#FAF7F2';
  const border = profile.displayTheme === 'highContrast' ? '#7A8899' : '#E5E0D8';
  const theme = { accent, border };
  const delayLimit = RESPONSE_DELAY_THRESHOLDS_SEC[profile.responsePace];

  if (savedRecord) return (
    <SafeAreaView style={[styles.screen, { backgroundColor: canvas }]}>
      <ScrollView contentContainerStyle={styles.page}>
        <View style={[styles.card, { borderColor: border }]}>
          <View style={styles.center}>
            <Text style={styles.check}>✓</Text>
            <Mascot id={profile.mascot} mood="celebrating" size={86} />
            <Text style={styles.title}>أحسنت! تم تسجيل النشاط</Text>
            <Text style={styles.small}>السؤال {questionIdx + 1} من {TARGET_SEQUENCE.length}</Text>
          </View>
          <View style={styles.grid}>
            <Metric label="طريقة النهاية" value={savedRecord.final_mode === 'drag_and_drop' ? 'سحب وإفلات' : 'عد بصري'} color="#EEF4EF" />
            <Metric label="المحاولات" value={String(savedRecord.attempts_count)} color="#FBF6E6" />
            <Metric label="وقت الاستجابة" value={`${Math.round(savedRecord.response_time_ms / 1000)} ث`} color="#EDF4F8" />
            <Metric label="النجوم" value="★ +3" color="#FDF2EB" />
          </View>
          <Text style={styles.small}>سبب التحويل: {formatSwitchReasonArabic(savedRecord.switch_reason)} · المساعدات: {savedRecord.hints_used}</Text>
          <Action label={questionIdx === TARGET_SEQUENCE.length - 1 ? 'إنهاء الجلسة وعرض النتائج' : 'السؤال التالي'} onPress={onNext} theme={theme} primary />
          
          <Text style={styles.small}>تُحفظ نتائج الأنشطة معًا عند انتهاء الجلسة.</Text>
          <Action label="العودة للرئيسية" onPress={exit} theme={theme} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: canvas }]}>
      <ScrollView scrollEnabled={!dragging} removeClippedSubviews={false} contentContainerStyle={styles.page}>
        <View style={styles.header}>
          <Action label="خروج" onPress={exit} disabled={saving} theme={theme} />
          <Text style={[styles.step, { color: accent }]}>{questionIdx + 1} / {TARGET_SEQUENCE.length}</Text>
          <Action label="استراحة" onPress={() => { stopSpeaking(); onOpenBreak(); }} disabled={blocked} theme={theme} />
        </View>
        <Text style={[styles.section, { color: accent }]}>
          {mode === 'visual_counting' ? 'العد البصري بالتفاحات' : 'السحب والإفلات إلى السلة'}
        </Text>
        <View style={[styles.card, { borderColor: border }]}>
          <View style={styles.guide}>
            <Mascot id={profile.mascot} mood={mode === 'drag_and_drop' ? 'encouraging' : feedback?.kind === 'gentle' ? 'thinking' : 'happy'} size={64} />
            <View style={styles.guideText}>
              <Text style={styles.title}>{mode === 'visual_counting' ? 'كم تفاحة ترى على الشاشة؟' : `ضع ${numberToArabicWord(targetNumber)} تفاحات في السلة`}</Text>
              <Text style={styles.small}>الوقت: {elapsedSec} ث · المحاولات: {totalAttempts}</Text>
            </View>
          </View>
          <View style={styles.row}>
            <Action label="🔊  استمع" onPress={() => say(prompt, decision.shouldSlowDownVoice)} disabled={blocked || !profile.voiceEnabled} theme={theme} />
            <Action label="؟  مساعدة" onPress={requestHelp} disabled={blocked} theme={theme} />
          </View>
          {!!switchNotice && <Text style={styles.notice}>{switchNotice}</Text>}
          {mode === 'visual_counting' ? <>
            <View style={styles.trayPeach}>
              <Text style={styles.small}>اضغط على كل تفاحة لتعدّها بصوت واضح</Text>
              <View style={styles.apples}>
                {Array.from({ length: targetNumber }, (_, index) => {
                  const order = countedIndices.indexOf(index);
                  return <Pressable key={index} accessibilityRole="button" accessibilityLabel={`تفاحة ${index + 1}`} disabled={blocked} onPress={() => countApple(index)}
                    style={[styles.countApple, order >= 0 && { borderColor: accent }]}>
                    <AppleSvg size={52} countedNumber={order >= 0 ? order + 1 : undefined} />
                  </Pressable>;
                })}
              </View>
              <Text style={[styles.small, { color: accent, fontWeight: '700' }]}>عدد التفاحات التي لمستها: {countedIndices.length}</Text>
            </View>
            <View style={styles.grid}>
              {options.map(num => (
                <Pressable key={num} accessibilityRole="button" disabled={blocked} onPress={() => chooseNumber(num)}
                  style={[styles.option, { borderColor: border }, wrongPickedOptions.includes(num) && styles.wrong]}>
                  <Text style={styles.optionNumber}>{num}</Text>
                  <Text style={styles.small}>{numberToArabicWord(num)}</Text>
                </Pressable>
              ))}
            </View>
          </> : <>
            <View style={styles.target}>
              <Text style={styles.targetNumber}>{targetNumber}</Text>
              <View style={styles.guideText}>
                <Text style={styles.title}>ضع {targetNumber} تفاحات في السلة</Text>
                <Text style={styles.small}>اسحب التفاحة أو المسها لإضافتها</Text>
              </View>
              <Text style={[styles.counter, { color: accent }]}>{basketIds.length} / {targetNumber}</Text>
            </View>
            <View style={[styles.tray, dragging && styles.trayDragging]}>
              <Text style={styles.small}>التفاحات المتاحة ({poolCount - basketIds.length})</Text>
              <View style={styles.apples}>
                {Array.from({ length: poolCount }, (_, id) => basketIds.includes(id) ? null : (
                  <DraggableApple key={id} appleId={id} basketRef={basketRef} onAdd={addApple} onDragChange={setDragging} disabled={blocked} />
                ))}
              </View>
            </View>
            <View ref={basketRef} collapsable={false} style={[styles.basket, dragging && { borderColor: accent }]}>
              <Text style={styles.basketTitle}>🧺 السلة</Text>
              <Text style={styles.small}>{basketIds.length ? 'المس التفاحة لإخراجها' : 'أسقط التفاحات هنا'}</Text>
              <View style={styles.apples}>
                {basketIds.map((id, i) => (
                  <Pressable key={id} accessibilityRole="button" accessibilityLabel="إخراج تفاحة من السلة" disabled={blocked} onPress={() => removeApple(id)} style={styles.basketApple}>
                    <AppleSvg size={34} countedNumber={i + 1} />
                  </Pressable>
                ))}
              </View>
            </View>
            <Action label="تحقق من إجابتي" primary disabled={blocked} onPress={verifyBasket} theme={theme} />
            <Action label="إفراغ السلة" disabled={blocked} onPress={() => { setBasketIds([]); setFeedback(null); }} theme={theme} />
          </>}
          {!!feedback && <Text style={[styles.feedback, feedback.kind === 'correct' && styles.notice]}>{feedback.text}</Text>}
          {saving && <Text accessibilityLiveRegion="polite" style={styles.small}>جارٍ تسجيل الإجابة...</Text>}
          {saveError && <>
            <Text style={styles.feedback}>تعذّر تسجيل الإجابة. أعد المحاولة.</Text>
            <Action label="إعادة المحاولة" primary theme={theme} onPress={() => { if (pendingRecord.current) void persist(pendingRecord.current); }} />
          </>}
          {mode === 'visual_counting' && profile.adaptiveEnabled && !blocked &&
            <Text style={styles.small}>التحويل التلقائي عند محاولتين أو {delayLimit} ثانية أو طلب المساعدة مرتين.</Text>}
          {mode === 'visual_counting' && !blocked && (
            <Action theme={theme} label="تجربة وضع السحب والإفلات" onPress={() => switchToBasket('manual_preview', 'لنجرّب السحب والإفلات.')} />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Metric({ label, value, color }: { label: string; value: string; color: string }) {
  return <View style={[styles.metric, { backgroundColor: color }]}><Text style={styles.small}>{label}</Text><Text style={styles.metricValue}>{value}</Text></View>;
}
function Action({ label, onPress, disabled, primary, theme }: { label: string; onPress: () => void; disabled?: boolean; primary?: boolean; theme: { accent: string; border: string } }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.button, { borderColor: theme.border }, primary && { backgroundColor: theme.accent, borderColor: theme.accent }, (pressed || disabled) && { opacity: 0.65 }]}>
    <Text style={[styles.buttonText, primary && { color: '#FFFFFF' }]}>{label}</Text>
  </Pressable>;
}
const styles = StyleSheet.create({
  screen: { flex: 1 },
  page: { width: '100%', maxWidth: 640, alignSelf: 'center', padding: 14, paddingBottom: 32, gap: 12 },
  header: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  step: { fontWeight: '800', fontSize: 16 },
  section: { fontWeight: '800', fontSize: 15, textAlign: 'center' },
  card: { borderWidth: 1, backgroundColor: '#FFFFFF', borderRadius: 24, padding: 14, gap: 15 },
  guide: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10 },
  guideText: { flex: 1, gap: 5 },
  title: { fontSize: 20, fontWeight: '800', color: '#1D3557', textAlign: 'center' },
  small: { fontSize: 13, lineHeight: 20, color: '#556677', textAlign: 'center' },
  row: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  button: { minHeight: 46, borderRadius: 15, paddingHorizontal: 15, paddingVertical: 11, borderWidth: 1, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontWeight: '700', color: '#1D3557', fontSize: 14, textAlign: 'center' },
  notice: { backgroundColor: '#EEF4EF', borderColor: '#95B89E', borderWidth: 1, borderRadius: 16, color: '#2F583B', padding: 12, textAlign: 'center', lineHeight: 22, fontWeight: '700' },
  trayPeach: { backgroundColor: '#FDF2EB', borderColor: '#ECD7C6', borderWidth: 1, borderRadius: 23, padding: 12, gap: 10 },
  apples: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', overflow: 'visible' },
  countApple: { padding: 8, margin: 4, backgroundColor: '#FFFFFF', borderColor: 'transparent', borderWidth: 2, borderRadius: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 9 },
  option: { width: '48%', borderWidth: 2, borderRadius: 16, backgroundColor: '#FFFFFF', minHeight: 82, justifyContent: 'center', alignItems: 'center' },
  wrong: { backgroundColor: '#FBF0F0', borderColor: '#E0B6B6' },
  optionNumber: { fontSize: 32, fontWeight: '800', color: '#1D3557' },
  target: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: '#FBF6E6', borderColor: '#E8D8A9', borderWidth: 1, borderRadius: 16, padding: 10, gap: 8 },
  targetNumber: { padding: 10, borderRadius: 13, borderWidth: 2, borderColor: '#D9A036', fontWeight: '800', fontSize: 30, color: '#1D3557', backgroundColor: '#FFFFFF' },
  counter: { fontSize: 15, fontWeight: '800' },
  tray: { backgroundColor: '#FAF7F2', borderColor: '#E5E0D8', borderWidth: 1, borderRadius: 17, padding: 9, gap: 7, overflow: 'visible' },
  trayDragging: { zIndex: 10, elevation: 3 },
  basket: { minHeight: 135, backgroundColor: '#F5EBDC', borderColor: '#C9A378', borderWidth: 2, borderStyle: 'dashed', borderRadius: 24, padding: 10, gap: 6, alignItems: 'center', justifyContent: 'center' },
  basketTitle: { fontSize: 17, color: '#7A5633', fontWeight: '800' },
  basketApple: { padding: 5, margin: 3, borderRadius: 10, borderWidth: 1, borderColor: '#C9A378', backgroundColor: '#FFFFFF' },
  feedback: { color: '#8C522E', backgroundColor: '#FDF2EB', borderRadius: 16, padding: 13, fontWeight: '700', lineHeight: 22, textAlign: 'center' },
  center: { alignItems: 'center', gap: 9 },
  check: { backgroundColor: '#EEF4EF', color: '#4F7E5B', borderColor: '#95B89E', borderWidth: 4, borderRadius: 42, width: 80, height: 80, fontSize: 45, textAlign: 'center', lineHeight: 70, fontWeight: '800' },
  metric: { width: '48%', borderRadius: 15, padding: 13, alignItems: 'center', gap: 5 },
  metricValue: { fontSize: 20, fontWeight: '800', color: '#1D3557', textAlign: 'center' },
});

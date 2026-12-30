import { router, useFocusEffect } from 'expo-router';
import { doc, getDoc } from 'firebase/firestore';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppleAdaptiveActivity } from '../components/AppleAdaptiveActivity';
import { useTheme } from '../context/ThemeContext';
import { auth, db } from '../firebase';
import { CHILD_ID, mapLearnerProfile } from '../services/learnerProfile';
import type { ChildProfile } from '../types/madarek';
import type { ActivityResultRecord } from '../contracts/teamContracts';
import type { SessionSummary } from '../engine/sessionSummary';
import { finishSession } from '../finishSession';
import { allocateSessionId } from '../getResults';
import { stopSpeaking } from '../utils/speech';

type Learner = { profile: ChildProfile; uid: string; sessionId: string };
type Completed = { summary: SessionSummary; records: ActivityResultRecord[] };

export default function ActivityScreen() {
  const { colors: theme, setMode } = useTheme();
  const [learner, setLearner] = useState<Learner | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [paused, setPaused] = useState(false);
  const [completed, setCompleted] = useState<Completed | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const savingRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      try {
        await auth.authStateReady();
        const user = auth.currentUser;
        if (!user || user.isAnonymous) {
          if (active) router.replace('/login');
          return;
        }
        const snapshot = await getDoc(doc(db, 'users', user.uid, 'children', CHILD_ID));
        if (!active) return;
        if (!snapshot.exists()) {
          router.replace('/child-profile');
          return;
        }
        const data = snapshot.data();
        const profile = mapLearnerProfile(data);
        const sessionId = await allocateSessionId(user.uid);
        if (!active) return;
        setMode(data.displayMode === 'contrast' ? 'contrast' : 'calm');
        setLearner({ profile, uid: user.uid, sessionId });
      } catch {
        if (active) setLoadError(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadProfile();
    return () => { active = false; };
  }, [attempt, setMode]);

  // Stack navigation leaves the question mounted behind the separate 30-second break.
  // Blur pauses its active response timer and audio; focus resumes without resetting answers.
  useFocusEffect(useCallback(() => {
    setPaused(false);
    return () => {
      stopSpeaking();
      setPaused(true);
    };
  }, []));

  function confirmExit() {
    if (savingRef.current) return;
    Alert.alert('إنهاء النشاط؟', completed ? 'قد تُفقد نتائج الجلسة التي لم يؤكَّد حفظها.' : 'لن تُحفظ نتائج هذه الجلسة غير المكتملة.', [
      { text: 'متابعة التعلم', style: 'cancel' },
      { text: 'الخروج', style: 'destructive', onPress: () => { stopSpeaking(); router.dismissTo('/home'); } },
    ]);
  }

  async function saveCompleted(result: Completed) {
    if (!learner || savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    setSaveError(false);
    try {
      await finishSession(result.summary, {
        sessionId: learner.sessionId,
        expectedUid: learner.uid,
        records: result.records,
      }, () => mountedRef.current);
    } catch {
      if (mountedRef.current) setSaveError(true);
    } finally {
      savingRef.current = false;
      if (mountedRef.current) setSaving(false);
    }
  }

  function complete(summary: SessionSummary, records: ActivityResultRecord[]) {
    if (savingRef.current || completed) return;
    stopSpeaking();
    const result = { summary, records };
    setCompleted(result);
    void saveCompleted(result);
  }

  if (loading || loadError || !learner || completed) {
    return (
      <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]}>
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          {(loading || saving) && <ActivityIndicator size="large" color={theme.button} />}
          <Text style={[styles.title, { color: theme.text }]}>
            {loading ? 'جارٍ تجهيز النشاط…' : completed ? saveError ? 'تعذر حفظ الجلسة' : 'جارٍ حفظ نتائجك…' : 'تعذر تحميل ملف الطفل'}
          </Text>
          <Text style={[styles.description, { color: theme.secondaryText }]}>
            {completed ? saveError ? 'تحقق من الاتصال بالإنترنت، ثم أعد الحفظ. لا حاجة لإعادة الأسئلة.' : 'تم إكمال الأنشطة، نُرسل النتائج إلى قاعدة البيانات.' : loadError ? 'تحقق من الاتصال وصلاحيات قاعدة البيانات.' : 'لحظة واحدة من فضلك.'}
          </Text>
          {loadError && <TouchableOpacity style={[styles.button, { backgroundColor: theme.button }]} onPress={() => { setLoading(true); setLoadError(false); setAttempt(n => n + 1); }}><Text style={styles.buttonText}>إعادة المحاولة</Text></TouchableOpacity>}
          {completed && saveError && <TouchableOpacity style={[styles.button, { backgroundColor: theme.button }]} onPress={() => void saveCompleted(completed)}><Text style={styles.buttonText}>إعادة الحفظ</Text></TouchableOpacity>}
          {!saving && !loading && <TouchableOpacity onPress={completed ? confirmExit : () => router.dismissTo('/home')}><Text style={[styles.link, { color: theme.button }]}>العودة للرئيسية</Text></TouchableOpacity>}
        </View>
      </SafeAreaView>
    );
  }

  return <AppleAdaptiveActivity
    profile={learner.profile}
    childId={CHILD_ID}
    paused={paused}
    onExit={confirmExit}
    onOpenBreak={() => {
      setPaused(true);
      stopSpeaking();
      router.push('/break');
    }}
    onResultSaved={() => { /* Records are accumulated by AppleAdaptiveActivity. */ }}
    onSessionComplete={complete}
  />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', padding: 22 },
  card: { borderWidth: 1, borderRadius: 25, padding: 25, gap: 16, alignItems: 'center' },
  title: { fontSize: 23, fontWeight: '800', textAlign: 'center' },
  description: { fontSize: 15, lineHeight: 24, textAlign: 'center' },
  button: { minHeight: 50, padding: 15, borderRadius: 16, width: '100%', alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  link: { fontWeight: '700', fontSize: 15, padding: 10 },
});

import {
  router,
  useFocusEffect,
  useLocalSearchParams,
} from 'expo-router';

import { doc, getDoc } from 'firebase/firestore';
import { useCallback, useState } from 'react';
import { auth, db } from '../firebase';
import { getResults } from '../getResults';

import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';

const subjects = [
  {
    id: 'math',
    title: 'الرياضيات والعد',
    emoji: '🔢',
    color: '#EAF1E7',
    accent: '#789B82',
  },
  {
    id: 'arabic',
    title: 'اللغة والحروف',
    emoji: '📚',
    color: '#FFF0E2',
    accent: '#D69A61',
  },
  {
    id: 'life',
    title: 'المهارات الحياتية',
    emoji: '🤝',
    color: '#E9F2F4',
    accent: '#78A9B2',
  },
  {
    id: 'science',
    title: 'العلوم والطبيعة',
    emoji: '🌱',
    color: '#FFF5D9',
    accent: '#C6A34F',
  },
];

const quickLinks = [
  {
    id: 'profile',
    title: 'ملف الطفل',
    subtitle: 'بيانات واحتياجات الطفل',
    emoji: '👦',
    color: '#EAF1E7',
  },
  {
    id: 'content',
    title: 'المحتوى',
    subtitle: 'المواد التعليمية',
    emoji: '📚',
    color: '#FFF0E2',
  },
  {
    id: 'reports',
    title: 'التقارير',
    subtitle: 'متابعة مستوى التقدم',
    emoji: '📊',
    color: '#E9F2F4',
  },
  {
    id: 'activities',
    title: 'الأنشطة',
    subtitle: 'تعلّم والعب',
    emoji: '🧩',
    color: '#FFF5D9',
  },
];

export default function HomeScreen() {
  const { colors: theme, mode, setMode } = useTheme();
  const isHighContrast = mode === 'contrast';

  const { subjects: selectedParam } = useLocalSearchParams<{
    subjects?: string;
  }>();

  const [activeTab, setActiveTab] = useState('home');
  const [childName, setChildName] = useState('');
  const [progress, setProgress] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const [selectedIds, setSelectedIds] = useState<string[]>(
    typeof selectedParam === 'string'
      ? selectedParam.split(',').filter(Boolean)
      : []
  );

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadData() {
        setLoading(true);
        setMessage('');
        setChildName('');
        setProgress(null);
        setSelectedIds([]);

        try {
          await auth.authStateReady();

          const user = auth.currentUser;

          if (!user || user.isAnonymous) {
            if (active) router.replace('/login');
            return;
          }

          const childRef = doc(
            db,
            'users',
            user.uid,
            'children',
            'child_001'
          );

          const snapshot = await getDoc(childRef);

          if (!active) return;

          if (!snapshot.exists()) {
            router.replace('/child-profile');
            return;
          }

          const data = snapshot.data();

          setChildName(
            typeof data.name === 'string'
              ? data.name
              : ''
          );

          if (Array.isArray(data.selectedSubjects)) {
            setSelectedIds(
              data.selectedSubjects.filter(
                (id: string) =>
                  subjects.some((subject) => subject.id === id)
              )
            );
          }

          if (
            data.displayMode === 'calm' ||
            data.displayMode === 'contrast'
          ) {
            setMode(data.displayMode);
          }

          const results = await getResults();

          if (!active) return;

          if (results && Number.isFinite(results.accuracy)) {
            setProgress(
              Math.max(0, Math.min(100, results.accuracy))
            );
          }

        } catch (error) {
          console.error('Home Firebase Error:', error);

          if (active) {
            setMessage('تعذر استرجاع بعض البيانات');
          }

        } finally {
          if (active) setLoading(false);
        }
      }

      setActiveTab('home');
      loadData();

      return () => {
        active = false;
      };
    }, [setMode])
  );

  const selectedSubjects = subjects.filter((subject) =>
    selectedIds.includes(subject.id)
  );

  const progressWidth = `${progress ?? 0}%` as `${number}%`;

  const handleEditSubjects = () => {
    if (loading) return;

    router.push({
      pathname: '/explore',
      params: {
        subjects: selectedIds.join(','),
      },
    });
  };

  const openSubject = (title: string, id: string) => {
    router.push({
      pathname: '/subject',
      params: { title, id },
    });
  };

  const openActivities = () => {
    if (loading) return;
    if (!selectedIds.includes('math')) {
      Alert.alert(
        'الأنشطة التعليمية',
        'اختاري الرياضيات والعد من المواد التعليمية لبدء نشاط التفاحات.',
        [{ text: 'إلغاء', style: 'cancel' }, { text: 'اختيار المواد', onPress: handleEditSubjects }]
      );
      return;
    }
    router.push('/activity');
  };

  const handleQuickLink = (id: string) => {
    if (id === 'profile') {
      router.push('/child-profile');

    } else if (id === 'content') {
      handleEditSubjects();

    } else if (id === 'reports') {
      router.push('/progress');

    } else if (id === 'activities') {
      openActivities();
    }
  };

  const handleTab = (id: string) => {
    if (id === 'home') setActiveTab('home');

    if (id === 'reports') {
      router.push('/progress');
    }

    if (id === 'activities') {
      openActivities();
    }

    if (id === 'settings') {
      router.push('/child-profile');
    }
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: theme.background }
      ]}
    >
      <View style={styles.page}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.decorations}>
            <Text
              style={[
                styles.star,
                isHighContrast && { color: theme.button }
              ]}
            >
              ✦
            </Text>

            <Text
              style={[
                styles.cloud,
                isHighContrast && { color: theme.button }
              ]}
            >
              ☁
            </Text>

            <Text
              style={[
                styles.smallStar,
                isHighContrast && { color: theme.button }
              ]}
            >
              ✧
            </Text>
          </View>

          <View style={styles.header}>
            <View>
              <Text
                style={[
                  styles.headerLabel,
                  { color: theme.text }
                ]}
              >
                الرئيسية
              </Text>

              <Text
                style={[
                  styles.headerSubtitle,
                  { color: theme.secondaryText }
                ]}
              >
                مساحتك للتعلّم والاكتشاف
              </Text>
            </View>

            <Image
              source={require('../../assets/images/madarek_logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          <View
            style={[
              styles.welcomeCard,
              {
                backgroundColor: isHighContrast
                  ? theme.card
                  : '#E7F0E5',

                borderColor: isHighContrast
                  ? theme.border
                  : '#D7E4D3',
              },
            ]}
          >
            <View style={styles.welcomeText}>
              <Text
                style={[
                  styles.welcomeSmall,
                  { color: theme.button }
                ]}
              >
                مرحبًا بك في مدارك 👋
              </Text>

              <Text
                style={[
                  styles.title,
                  { color: theme.text }
                ]}
              >
                {childName
                  ? `أهلًا يا ${childName}!`
                  : 'أهلًا يا بطل!'}
              </Text>

              <Text
                style={[
                  styles.subtitle,
                  { color: theme.secondaryText }
                ]}
              >
                مستعد نبدأ رحلة جديدة من التعلّم؟
              </Text>
            </View>

            <Text style={styles.welcomeEmoji}>
              🌈
            </Text>
          </View>

          {!!message && (
            <Text
              style={[
                styles.subtitle,
                { color: theme.secondaryText }
              ]}
            >
              {message}
            </Text>
          )}

          <View
            style={[
              styles.progressCard,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}
          >
            <View style={styles.progressHeader}>
              <Text
                style={[
                  styles.progressTitle,
                  { color: theme.text }
                ]}
              >
                مستوى التقدم
              </Text>

              <Text style={styles.progressEmoji}>
                🏆
              </Text>
            </View>

            <View style={styles.progressInfo}>
              <Text
                style={[
                  styles.progressPercent,
                  { color: theme.button }
                ]}
              >
                {loading
                  ? '...'
                  : progress === null
                  ? '—'
                  : `${progress}%`}
              </Text>

              <Text
                style={[
                  styles.progressCaption,
                  { color: theme.secondaryText }
                ]}
              >
                {loading
                  ? 'جارٍ استرجاع التقدم'
                  : progress === null
                  ? 'لا توجد نتائج بعد'
                  : 'نسبة الإجابات الصحيحة في آخر جلسة'}
              </Text>
            </View>

            <View
              style={[
                styles.progressBackground,
                { backgroundColor: theme.soft }
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    backgroundColor: theme.progress,
                    width: progressWidth,
                  }
                ]}
              />
            </View>

            <Text
              style={[
                styles.progressHint,
                { color: theme.secondaryText }
              ]}
            >
              كل خطوة صغيرة تقرّبك من إنجاز جديد ⭐
            </Text>
          </View>

          <View style={styles.sectionHeader}>
            <Text
              style={[
                styles.sectionTitle,
                { color: theme.text }
              ]}
            >
              الوصول السريع
            </Text>

            <Text style={styles.sectionEmoji}>
              ⚡
            </Text>
          </View>

          <View style={styles.quickGrid}>
            {quickLinks.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.quickCard,
                  {
                    backgroundColor: isHighContrast
                      ? theme.card
                      : item.color,

                    borderColor: isHighContrast
                      ? theme.border
                      : '#FFFFFF',
                  },
                ]}
                onPress={() => handleQuickLink(item.id)}
                activeOpacity={0.8}
              >
                <Text style={styles.quickEmoji}>
                  {item.emoji}
                </Text>

                <Text
                  style={[
                    styles.quickTitle,
                    { color: theme.text }
                  ]}
                >
                  {item.title}
                </Text>

                <Text
                  style={[
                    styles.quickSubtitle,
                    { color: theme.secondaryText }
                  ]}
                >
                  {item.subtitle}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.sectionHeader}>
            <Text
              style={[
                styles.sectionTitle,
                { color: theme.text }
              ]}
            >
              موادي التعليمية
            </Text>

            <Text
              style={[
                styles.subjectCount,
                { color: theme.secondaryText }
              ]}
            >
              {selectedSubjects.length} مواد
            </Text>
          </View>

          {loading ? (
            <Text
              style={[
                styles.emptyText,
                { color: theme.secondaryText }
              ]}
            >
              جارٍ استرجاع المواد التعليمية...
            </Text>

          ) : selectedSubjects.length > 0 ? (
            selectedSubjects.map((subject) => (
              <TouchableOpacity
                key={subject.id}
                style={[
                  styles.subjectCard,
                  {
                    backgroundColor: isHighContrast
                      ? theme.card
                      : subject.color,

                    borderWidth: isHighContrast ? 1 : 0,
                    borderColor: theme.border,
                  },
                ]}
                onPress={() =>
                  openSubject(subject.title, subject.id)
                }
                activeOpacity={0.8}
              >
                <View
                  style={[
                    styles.arrowCircle,
                    { backgroundColor: theme.soft }
                  ]}
                >
                  <Text
                    style={[
                      styles.arrow,
                      { color: theme.button }
                    ]}
                  >
                    ←
                  </Text>
                </View>

                <Text
                  style={[
                    styles.subjectTitle,
                    { color: theme.text }
                  ]}
                >
                  {subject.title}
                </Text>

                <View
                  style={[
                    styles.emojiCircle,
                    { backgroundColor: theme.soft }
                  ]}
                >
                  <Text style={styles.emoji}>
                    {subject.emoji}
                  </Text>
                </View>
              </TouchableOpacity>
            ))

          ) : (
            <View
              style={[
                styles.emptyCard,
                {
                  backgroundColor: theme.card,
                  borderColor: theme.border
                },
              ]}
            >
              <Text style={styles.emptyEmoji}>
                📚
              </Text>

              <Text
                style={[
                  styles.emptyText,
                  { color: theme.secondaryText }
                ]}
              >
                {message
                  ? 'تعذر التحقق من المواد المحفوظة.'
                  : 'ما تم اختيار مواد تعليمية حتى الآن.'}
              </Text>

              <TouchableOpacity onPress={handleEditSubjects}>
                <Text
                  style={[
                    styles.emptyLink,
                    { color: theme.button }
                  ]}
                >
                  اختيار المواد
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity
            style={[
              styles.editButton,
              { backgroundColor: theme.button },
              loading && { opacity: 0.6 }
            ]}
            onPress={handleEditSubjects}
            disabled={loading}
            activeOpacity={0.85}
          >
            <Text style={styles.editButtonText}>
              تعديل المواد التعليمية
            </Text>
          </TouchableOpacity>

          <View
            style={[
              styles.motivationCard,
              {
                backgroundColor: isHighContrast
                  ? theme.soft
                  : '#FFF3D9'
              },
            ]}
          >
            <Text style={styles.motivationEmoji}>
              🌱
            </Text>

            <Text
              style={[
                styles.motivationText,
                { color: theme.text }
              ]}
            >
              نتعلّم بطريقتنا .. ونوسّع مداركنا
            </Text>
          </View>

          <Text
            style={[
              styles.footer,
              { color: theme.secondaryText }
            ]}
          >
            لكل طفل مداركه .. ولكل رحلة بداية
          </Text>
        </ScrollView>

        <View
          style={[
            styles.bottomBar,
            {
              backgroundColor: theme.card,
              borderTopColor: theme.border,
            },
          ]}
        >
          <TouchableOpacity
            style={styles.tab}
            onPress={() => handleTab('home')}
          >
            <Text
              style={[
                styles.tabEmoji,
                {
                  color: activeTab === 'home'
                    ? theme.button
                    : theme.secondaryText
                }
              ]}
            >
              🏠
            </Text>

            <Text
              style={[
                styles.tabText,
                {
                  color: activeTab === 'home'
                    ? theme.button
                    : theme.secondaryText
                },
                activeTab === 'home' && styles.activeTabText
              ]}
            >
              الرئيسية
            </Text>

            {activeTab === 'home' && (
              <View
                style={[
                  styles.activeDot,
                  { backgroundColor: theme.button }
                ]}
              />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tab}
            onPress={() => handleTab('reports')}
          >
            <Text
              style={[
                styles.tabEmoji,
                {
                  color: activeTab === 'reports'
                    ? theme.button
                    : theme.secondaryText
                }
              ]}
            >
              📊
            </Text>

            <Text
              style={[
                styles.tabText,
                {
                  color: activeTab === 'reports'
                    ? theme.button
                    : theme.secondaryText
                },
                activeTab === 'reports' && styles.activeTabText
              ]}
            >
              التقارير
            </Text>

            {activeTab === 'reports' && (
              <View
                style={[
                  styles.activeDot,
                  { backgroundColor: theme.button }
                ]}
              />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tab}
            onPress={() => handleTab('activities')}
          >
            <Text
              style={[
                styles.tabEmoji,
                {
                  color: activeTab === 'activities'
                    ? theme.button
                    : theme.secondaryText
                }
              ]}
            >
              🧩
            </Text>

            <Text
              style={[
                styles.tabText,
                {
                  color: activeTab === 'activities'
                    ? theme.button
                    : theme.secondaryText
                },
                activeTab === 'activities' && styles.activeTabText
              ]}
            >
              الأنشطة
            </Text>

            {activeTab === 'activities' && (
              <View
                style={[
                  styles.activeDot,
                  { backgroundColor: theme.button }
                ]}
              />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tab}
            onPress={() => handleTab('settings')}
          >
            <Text
              style={[
                styles.tabEmoji,
                {
                  color: activeTab === 'settings'
                    ? theme.button
                    : theme.secondaryText
                }
              ]}
            >
              ⚙️
            </Text>

            <Text
              style={[
                styles.tabText,
                {
                  color: activeTab === 'settings'
                    ? theme.button
                    : theme.secondaryText
                },
                activeTab === 'settings' && styles.activeTabText
              ]}
            >
              الإعدادات
            </Text>

            {activeTab === 'settings' && (
              <View
                style={[
                  styles.activeDot,
                  { backgroundColor: theme.button }
                ]}
              />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  page: {
    flex: 1,
  },

  content: {
    padding: 20,
    paddingTop: 10,
    paddingBottom: 25,
  },

  decorations: {
    height: 28,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
  },

  star: {
    fontSize: 22,
    color: '#D6AD65',
  },

  cloud: {
    fontSize: 25,
    color: '#A8C9D0',
  },

  smallStar: {
    fontSize: 19,
    color: '#D6AD65',
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },

  headerLabel: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'right',
  },

  headerSubtitle: {
    fontSize: 11,
    textAlign: 'right',
    marginTop: 5,
  },

  logo: {
    width: 115,
    height: 62,
  },

  welcomeCard: {
    borderRadius: 24,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 17,
    borderWidth: 1,
  },

  welcomeText: {
    flex: 1,
  },

  welcomeSmall: {
    fontSize: 12,
    textAlign: 'right',
    marginBottom: 7,
    fontWeight: '600',
  },

  title: {
    fontSize: 23,
    fontWeight: 'bold',
    textAlign: 'right',
    marginBottom: 8,
  },

  subtitle: {
    fontSize: 12,
    textAlign: 'right',
    lineHeight: 20,
  },

  welcomeEmoji: {
    fontSize: 42,
    marginLeft: 10,
  },

  progressCard: {
    borderRadius: 22,
    padding: 18,
    marginBottom: 25,
    borderWidth: 1,
  },

  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  progressTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },

  progressEmoji: {
    fontSize: 24,
  },

  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
    marginBottom: 10,
  },

  progressPercent: {
    fontSize: 20,
    fontWeight: 'bold',
  },

  progressCaption: {
    fontSize: 12,
    flexShrink: 1,
    marginLeft: 8,
  },

  progressBackground: {
    height: 10,
    borderRadius: 10,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    borderRadius: 10,
  },

  progressHint: {
    fontSize: 11,
    textAlign: 'right',
    marginTop: 10,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    marginBottom: 15,
    gap: 8,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },

  sectionEmoji: {
    fontSize: 19,
  },

  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 27,
  },

  quickCard: {
    width: '48%',
    minHeight: 130,
    borderRadius: 19,
    padding: 14,
    alignItems: 'flex-end',
    justifyContent: 'center',
    borderWidth: 1,
  },

  quickEmoji: {
    fontSize: 27,
    marginBottom: 9,
  },

  quickTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'right',
  },

  quickSubtitle: {
    fontSize: 10,
    textAlign: 'right',
    marginTop: 5,
  },

  subjectCount: {
    fontSize: 12,
  },

  subjectCard: {
    minHeight: 82,
    borderRadius: 19,
    padding: 14,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },

  emojiCircle: {
    width: 50,
    height: 50,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },

  emoji: {
    fontSize: 26,
  },

  subjectTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'right',
    marginRight: 13,
  },

  arrowCircle: {
    width: 31,
    height: 31,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  arrow: {
    fontSize: 20,
  },

  emptyCard: {
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
  },

  emptyEmoji: {
    fontSize: 30,
    marginBottom: 10,
  },

  emptyText: {
    textAlign: 'center',
    fontSize: 13,
  },

  emptyLink: {
    fontWeight: 'bold',
    marginTop: 12,
  },

  editButton: {
    padding: 15,
    borderRadius: 18,
    marginTop: 12,
  },

  editButtonText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontSize: 14,
    fontWeight: 'bold',
  },

  motivationCard: {
    borderRadius: 17,
    padding: 15,
    marginTop: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  motivationEmoji: {
    fontSize: 20,
  },

  motivationText: {
    fontSize: 12,
    fontWeight: '600',
  },

  footer: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 11,
  },

  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 10,
    paddingBottom: 8,
    paddingHorizontal: 5,
  },

  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },

  tabEmoji: {
    fontSize: 20,
  },

  tabText: {
    fontSize: 10,
  },

  activeTabText: {
    fontWeight: 'bold',
  },

  activeDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginTop: 1,
  },
});
import { router, useLocalSearchParams } from 'expo-router';
import {
  doc,
  getDoc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { auth, db } from '../firebase';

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
    icon: '🔢',
    color: '#EAF1E7',
    accent: '#789B82',
    description: 'نكتشف الأرقام ونلعب معها',
  },
  {
    id: 'arabic',
    title: 'اللغة والحروف',
    icon: '📚',
    color: '#FFF0E2',
    accent: '#D69A61',
    description: 'نتعرف على الحروف والكلمات',
  },
  {
    id: 'life',
    title: 'المهارات الحياتية',
    icon: '🤝',
    color: '#E9F2F4',
    accent: '#78A9B2',
    description: 'نتعلم مهارات من حياتنا',
  },
  {
    id: 'science',
    title: 'العلوم والطبيعة',
    icon: '🌱',
    color: '#FFF5D9',
    accent: '#C6A34F',
    description: 'نستكشف العالم من حولنا',
  },
];

export default function ExploreScreen() {
  const { colors: theme, mode, setMode } = useTheme();
  const isHighContrast = mode === 'contrast';

  const { subjects: previousSubjects } = useLocalSearchParams<{
    subjects?: string;
  }>();

  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(
    () => previousSubjects
      ? previousSubjects.split(',').filter(Boolean)
      : []
  );

  const [saving, setSaving] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);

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

        if (
          !previousSubjects &&
          Array.isArray(data.selectedSubjects)
        ) {
          setSelectedSubjects(
            data.selectedSubjects.filter(
              (id: string) =>
                subjects.some((subject) => subject.id === id)
            )
          );
        }

        if (
          data.displayMode === 'contrast' ||
          data.displayMode === 'calm'
        ) {
          setMode(data.displayMode);
        }

      } catch (error) {
        console.error('Profile error:', error);

        if (active) {
          Alert.alert(
            'تنبيه',
            'تعذر استرجاع إعدادات الطفل'
          );
        }

      } finally {
        if (active) setLoadingProfile(false);
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [previousSubjects, setMode]);

  const toggleSubject = (id: string) => {
    if (loadingProfile || saving) return;

    setSelectedSubjects((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  };

  const handleContinue = async () => {
    if (saving || loadingProfile) return;

    if (selectedSubjects.length === 0) {
      Alert.alert(
        'اختاري مادة أولاً',
        'حددي مادة واحدة على الأقل للمتابعة.'
      );
      return;
    }

    const user = auth.currentUser;

    if (!user || user.isAnonymous) {
      router.replace('/login');
      return;
    }

    setSaving(true);

    try {
      await updateDoc(
        doc(
          db,
          'users',
          user.uid,
          'children',
          'child_001'
        ),
        {
          selectedSubjects,
          updatedAt: serverTimestamp(),
        }
      );

      router.replace({
        pathname: '/home',
        params: {
          subjects: selectedSubjects.join(','),
        },
      });

    } catch (error) {
      console.error('Firestore error:', error);

      Alert.alert(
        'خطأ',
        'تعذر حفظ المواد المختارة'
      );

    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: theme.background }
      ]}
    >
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
          <Text
            style={[
              styles.stepText,
              { color: theme.button }
            ]}
          >
            رحلة التعلم - الخطوة الثانية 🌱
          </Text>

          <View
            style={[
              styles.progressBackground,
              { backgroundColor: theme.border }
            ]}
          >
            <View
              style={[
                styles.progressFill,
                { backgroundColor: theme.progress }
              ]}
            />
          </View>

          <View style={styles.logoRow}>
            <Image
              source={require('../../assets/images/madarek_logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />

            <View
              style={[
                styles.stepBadge,
                { backgroundColor: theme.soft }
              ]}
            >
              <Text
                style={[
                  styles.stepNumber,
                  { color: theme.text }
                ]}
              >
                ٢ من ٢
              </Text>
            </View>
          </View>
        </View>

        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
            },
          ]}
        >
          <View
            style={[
              styles.welcomeBadge,
              { backgroundColor: theme.badge }
            ]}
          >
            <Text
              style={[
                styles.welcomeBadgeText,
                { color: theme.button }
              ]}
            >
              ⭐ اكتشف وتعلّم واستمتع
            </Text>
          </View>

          <Text
            style={[
              styles.title,
              { color: theme.text }
            ]}
          >
            ماذا نحب أن نتعلم؟
          </Text>

          <Text
            style={[
              styles.description,
              { color: theme.secondaryText }
            ]}
          >
            اختر المجالات التي ترغب أن يبدأ طفلك بالتعلم فيها.
            يمكنك اختيار أكثر من مادة!
          </Text>

          <View style={styles.subjectsContainer}>
            {subjects.map((subject) => {
              const selected =
                selectedSubjects.includes(subject.id);

              return (
                <TouchableOpacity
                  key={subject.id}
                  style={[
                    styles.subjectCard,
                    {
                      backgroundColor: isHighContrast
                        ? '#FFFFFF'
                        : subject.color,

                      borderColor: isHighContrast
                        ? theme.button
                        : selected
                        ? subject.accent
                        : 'transparent',
                    },
                    selected && styles.selectedCard,
                  ]}
                  onPress={() => toggleSubject(subject.id)}
                  disabled={loadingProfile || saving}
                  activeOpacity={0.8}
                >
                  {selected && (
                    <View
                      style={[
                        styles.checkMark,
                        {
                          backgroundColor: isHighContrast
                            ? theme.button
                            : subject.accent,
                        },
                      ]}
                    >
                      <Text style={styles.checkText}>
                        ✓
                      </Text>
                    </View>
                  )}

                  <View
                    style={[
                      styles.iconCircle,
                      {
                        backgroundColor: isHighContrast
                          ? theme.soft
                          : '#FFFFFF99',
                      },
                    ]}
                  >
                    <Text style={styles.subjectIcon}>
                      {subject.icon}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.subjectTitle,
                      { color: theme.text },
                    ]}
                  >
                    {subject.title}
                  </Text>

                  <Text
                    style={[
                      styles.subjectDescription,
                      { color: theme.secondaryText },
                    ]}
                  >
                    {subject.description}
                  </Text>

                  <Text
                    style={[
                      styles.selectText,
                      {
                        color: isHighContrast
                          ? theme.button
                          : subject.accent,
                      },
                    ]}
                  >
                    {selected
                      ? 'تم الاختيار ✓'
                      : 'اضغط للاختيار'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View
            style={[
              styles.counterBox,
              { backgroundColor: theme.soft },
            ]}
          >
            <Text style={styles.counterIcon}>
              🎒
            </Text>

            <Text
              style={[
                styles.counter,
                { color: theme.text }
              ]}
            >
              المواد المختارة: {selectedSubjects.length} من {subjects.length}
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.button,
              {
                backgroundColor: theme.button,
                shadowColor: theme.button,
              },
              (saving || loadingProfile) && {
                opacity: 0.6
              },
            ]}
            onPress={handleContinue}
            disabled={saving || loadingProfile}
            activeOpacity={0.85}
          >
            <Text style={styles.buttonText}>
              {loadingProfile
                ? 'جارٍ استرجاع الإعدادات...'
                : saving
                ? 'جارٍ حفظ المواد...'
                : 'حفظ المواد والعودة للرئيسية ←'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.replace('/child-profile')}
            disabled={saving || loadingProfile}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.backText,
                { color: theme.button }
              ]}
            >
              → السابق
            </Text>
          </TouchableOpacity>
        </View>

        <Text
          style={[
            styles.footer,
            { color: theme.secondaryText }
          ]}
        >
          لكل طفل مداركه .. وطريقته في التعلم 🌱
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 10,
  },

  decorations: {
    height: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
  },

  star: {
    fontSize: 23,
    color: '#D6AD65',
  },

  cloud: {
    fontSize: 25,
    color: '#A8C9D0',
  },

  smallStar: {
    fontSize: 20,
    color: '#D6AD65',
  },

  header: {
    marginBottom: 20,
  },

  stepText: {
    textAlign: 'right',
    fontSize: 13,
    marginBottom: 10,
    fontWeight: '600',
  },

  progressBackground: {
    height: 7,
    borderRadius: 10,
    overflow: 'hidden',
  },

  progressFill: {
    width: '100%',
    height: '100%',
  },

  logoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
  },

  logo: {
    width: 125,
    height: 65,
  },

  stepBadge: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
  },

  stepNumber: {
    fontSize: 12,
    fontWeight: 'bold',
  },

  card: {
    borderRadius: 25,
    padding: 20,
    borderWidth: 1,
    elevation: 2,
  },

  welcomeBadge: {
    alignSelf: 'flex-end',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 14,
  },

  welcomeBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },

  title: {
    fontSize: 23,
    fontWeight: 'bold',
    textAlign: 'right',
  },

  description: {
    fontSize: 13,
    textAlign: 'right',
    marginTop: 9,
    marginBottom: 22,
    lineHeight: 22,
  },

  subjectsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },

  subjectCard: {
    width: '48%',
    minHeight: 190,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    borderWidth: 2,
  },

  selectedCard: {
    transform: [{ scale: 1.015 }],
  },

  iconCircle: {
    width: 65,
    height: 65,
    borderRadius: 33,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  checkMark: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 23,
    height: 23,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  checkText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  subjectIcon: {
    fontSize: 34,
  },

  subjectTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  subjectDescription: {
    fontSize: 10,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 16,
  },

  selectText: {
    fontSize: 11,
    marginTop: 9,
    fontWeight: '600',
  },

  counterBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    padding: 13,
    marginTop: 20,
    gap: 8,
  },

  counterIcon: {
    fontSize: 18,
  },

  counter: {
    fontSize: 13,
    fontWeight: '600',
  },

  button: {
    padding: 16,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 20,
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.15,
    shadowRadius: 7,
    elevation: 3,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },

  backButton: {
    alignItems: 'center',
    marginTop: 17,
  },

  backText: {
    fontSize: 14,
  },

  footer: {
    textAlign: 'center',
    marginTop: 22,
    marginBottom: 15,
    fontSize: 12,
  },
});
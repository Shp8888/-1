import { router, useLocalSearchParams } from 'expo-router';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';

export default function SubjectScreen() {
  const { title, id } = useLocalSearchParams<{
    title?: string;
    id?: string;
  }>();

  const { colors: theme, mode } = useTheme();
  const isHighContrast = mode === 'contrast';

  const subjectIcons: Record<string, string> = {
    math: '🔢',
    arabic: '📚',
    life: '🤝',
    science: '🌱',
  };

  const subjectColors: Record<string, string> = {
    math: '#EAF3FF',
    arabic: '#FFF3E8',
    life: '#EAF6EF',
    science: '#FFF8DF',
  };

  const subjectAccents: Record<string, string> = {
    math: '#3676C9',
    arabic: '#E69A42',
    life: '#4C9B70',
    science: '#D6A52D',
  };

  const icon = subjectIcons[id || ''] || '📚';
  const color = isHighContrast
    ? '#F0F3F9'
    : subjectColors[id || ''] || '#EAF3FF';

  const accent = isHighContrast
    ? theme.button
    : subjectAccents[id || ''] || '#3676C9';

  const isMath = id === 'math';
  const lessons = isMath ? [
    {
      number: 'نشاط تفاعلي',
      title: 'العد بالتفاحات',
      description: 'عدّ التفاحات واختر العدد، وانتقل للسحب والإفلات عند الحاجة.',
      icon: '🍎',
    },
  ] : [
    {
      number: 'الدرس الأول',
      title: 'التعرّف على الأساسيات',
      description: 'ابدأ رحلتك التعليمية وتعرّف على المفاهيم الأساسية.',
      icon: '🌟',
    },
    {
      number: 'الدرس الثاني',
      title: 'التدريب والتطبيق',
      description: 'جرّب مهاراتك من خلال أنشطة تعليمية بسيطة.',
      icon: '🎯',
    },
  ];

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={[styles.back, { color: theme.button }]}>
            → الرجوع لموادي التعليمية
          </Text>
        </TouchableOpacity>

        <View style={styles.logoRow}>
          <Text style={[styles.pageLabel, { color: theme.text }]}>
            المادة التعليمية
          </Text>

          <Image
            source={require('../../assets/images/madarek_logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        <View style={[styles.header, { backgroundColor: color }]}>
          <View style={styles.iconCircle}>
            <Text style={styles.icon}>{icon}</Text>
          </View>

          <Text style={[styles.title, { color: theme.text }]}>
            {title || 'المادة التعليمية'}
          </Text>

          <Text
            style={[
              styles.description,
              { color: theme.secondaryText },
            ]}
          >
            تعلّم واكتشف مهارات جديدة خطوة بخطوة
          </Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            الدروس والأنشطة
          </Text>

          <Text style={[styles.lessonCount, { color: theme.secondaryText }]}>
            {isMath ? 'نشاط واحد' : 'غير متاح حاليًا'}
          </Text>
        </View>

        {lessons.map((lesson, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.lessonCard,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}
            activeOpacity={0.85}
            disabled={!isMath}
            onPress={() => router.push('/activity')}
          >
            <View style={[styles.lessonIcon, { backgroundColor: color }]}>
              <Text style={styles.lessonEmoji}>{lesson.icon}</Text>
            </View>

            <View style={styles.lessonInfo}>
              <Text style={[styles.lessonNumber, { color: accent }]}>
                {lesson.number}
              </Text>

              <Text style={[styles.lessonTitle, { color: theme.text }]}>
                {lesson.title}
              </Text>

              <Text
                style={[
                  styles.lessonDescription,
                  { color: theme.secondaryText },
                ]}
              >
                {lesson.description}
              </Text>
            </View>

            <Text style={[styles.arrow, { color: accent }]}>{isMath ? '←' : 'قريبًا'}</Text>
          </TouchableOpacity>
        ))}

        <View
          style={[
            styles.tipCard,
            {
              backgroundColor: isHighContrast
                ? theme.soft
                : '#FFF8DF',
              borderColor: isHighContrast
                ? theme.border
                : 'transparent',
              borderWidth: isHighContrast ? 1 : 0,
            },
          ]}
        >
          <Text style={styles.tipIcon}>💡</Text>

          <Text
            style={[
              styles.tipText,
              {
                color: isHighContrast
                  ? theme.text
                  : '#806B36',
              },
            ]}
          >
            خذ وقتك في التعلّم، وكل خطوة صغيرة تقرّبك من هدفك.
          </Text>
        </View>

        <Text style={[styles.footer, { color: theme.secondaryText }]}>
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
    padding: 22,
    paddingBottom: 35,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 20,
  },
  back: {
    textAlign: 'right',
    fontSize: 14,
  },
  logoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pageLabel: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  logo: {
    width: 115,
    height: 60,
  },
  header: {
    borderRadius: 25,
    padding: 25,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  iconCircle: {
    width: 75,
    height: 75,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  icon: {
    fontSize: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  description: {
    fontSize: 13,
    marginTop: 10,
    textAlign: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    textAlign: 'right',
  },
  lessonCount: {
    fontSize: 12,
  },
  lessonCard: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
  },
  lessonIcon: {
    width: 52,
    height: 52,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lessonEmoji: {
    fontSize: 25,
  },
  lessonInfo: {
    flex: 1,
    marginHorizontal: 12,
  },
  lessonNumber: {
    fontSize: 12,
    textAlign: 'right',
  },
  lessonTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'right',
    marginTop: 6,
  },
  lessonDescription: {
    fontSize: 12,
    textAlign: 'right',
    marginTop: 6,
    lineHeight: 20,
  },
  arrow: {
    fontSize: 20,
  },
  tipCard: {
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  tipIcon: {
    fontSize: 25,
    marginRight: 10,
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    textAlign: 'right',
    lineHeight: 21,
  },
  footer: {
    textAlign: 'center',
    marginTop: 25,
    fontSize: 12,
  },
});
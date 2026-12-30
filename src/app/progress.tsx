import { useEffect, useState } from 'react';
import {
    Image,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { Colors } from '@/constants/theme';
import { getResults } from '../getResults';

const colors = Colors.light;

type Results = {
  correctAnswers: number;
  wrongAnswers: number;
  completedActivities: number;
  totalActivities: number;
  duration: number;
  accuracy: number;
  improvement: number | null;
  accuracyHistory: number[];
};

export default function ProgressScreen() {

  const [results, setResults] = useState<Results | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {

    async function loadResults() {
      try {
        const data = await getResults();

        if (data) {
          setResults(data);
        } else {
          setMessage('لا توجد نتائج محفوظة');
        }

      } catch (error) {
        console.error('Firebase Error:', error);
        setMessage('تعذر استرجاع النتائج');
      } finally {
        setLoading(false);
      }
    }

    loadResults();

  }, []);

  function formatDuration(seconds: number) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(
      remainingSeconds
    ).padStart(2, '0')}`;
  }

  const improvement = results?.improvement ?? null;
  const history = results?.accuracyHistory ?? [];
  const isDecline = improvement !== null && improvement < 0;

  function improvementMessage() {

    if (loading) {
      return 'جاري استرجاع معدل التحسن';
    }

    if (!results) {
      return 'لا توجد نتائج للمقارنة';
    }

    if (improvement === null) {
      return 'ستظهر المقارنة بعد الجلسة القادمة';
    }

    if (improvement > 0) {
      return 'ارتفعت نسبة الإجابات الصحيحة مقارنة بالجلسة السابقة';
    }

    if (improvement < 0) {
      return 'انخفضت نسبة الإجابات الصحيحة مقارنة بالجلسة السابقة';
    }

    return 'نسبة الإجابات الصحيحة مماثلة للجلسة السابقة';
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >

        <Image
          source={require('../../assets/logo.png')}
          style={styles.logoImage}
          resizeMode="contain"
        />

        <View style={styles.successCircle}>
          <Text style={styles.successIcon}>✓</Text>
        </View>

        <Text style={styles.title}>
          أحسنت! انتهت رحلة التعلم
        </Text>

        <Text style={styles.subtitle}>
          إليك ملخص أداء طفلك في هذه الجلسة
        </Text>

        {loading && (
          <Text style={styles.subtitle}>
            جاري استرجاع النتائج...
          </Text>
        )}

        {!!message && (
          <Text style={styles.subtitle}>
            {message}
          </Text>
        )}

        <View style={styles.row}>

          <View style={styles.card}>
            <View style={[styles.iconBox, {
              backgroundColor: '#FBE9E5'
            }]}>
              <Text style={[styles.icon, {
                color: '#C97670'
              }]}>✕</Text>
            </View>

            <Text style={styles.number}>
              {results?.wrongAnswers ?? '—'}
            </Text>

            <Text style={styles.label}>
              الإجابات الخاطئة
            </Text>
          </View>

          <View style={styles.card}>
            <View style={[styles.iconBox, {
              backgroundColor: '#E8F2E2'
            }]}>
              <Text style={[styles.icon, {
                color: '#65A85E'
              }]}>✓</Text>
            </View>

            <Text style={styles.number}>
              {results?.correctAnswers ?? '—'}
            </Text>

            <Text style={styles.label}>
              الإجابات الصحيحة
            </Text>
          </View>

        </View>

        <View style={styles.row}>

          <View style={styles.card}>
            <View style={[styles.iconBox, {
              backgroundColor: '#FFF2D4'
            }]}>
              <Text style={styles.icon}>◷</Text>
            </View>

            <Text style={styles.number}>
              {results ? formatDuration(results.duration) : '—'}
            </Text>

            <Text style={styles.label}>
              الوقت المستغرق
            </Text>
          </View>

          <View style={styles.card}>
            <View style={[styles.iconBox, {
              backgroundColor: '#E5EDF9'
            }]}>
              <Text style={styles.icon}>▤</Text>
            </View>

            <Text style={styles.number}>
              {results
                ? `${results.completedActivities} / ${results.totalActivities}`
                : '—'}
            </Text>

            <Text style={styles.label}>
              الأنشطة المكتملة
            </Text>
          </View>

        </View>

        <View style={styles.improvementCard}>

          <Text style={styles.cardTitle}>
            معدل تحسن الطفل ↗
          </Text>

          <Text
            style={[
              styles.improvement,
              isDecline && { color: '#C97670' },
            ]}
          >
            {improvement === null
              ? '—'
              : `${improvement > 0 ? '+' : ''}${
                  Math.round(improvement * 10) / 10
                } نقطة مئوية`}
          </Text>

          <Text style={styles.description}>
            مقارنة بالجلسة السابقة
          </Text>

          {history.length > 0 && (
            <View style={styles.chart}>

              {history.map((value, index) => (
                <View key={index} style={styles.barColumn}>

                  <Text style={styles.barValue}>
                    {value}%
                  </Text>

                  <View
                    style={[
                      styles.bar,
                      {
                        height: Math.max(0, Math.min(100, value)) * 1.5,
                        backgroundColor:
                          index === history.length - 1
                            ? '#65A85E'
                            : '#B9D9AE',
                      },
                    ]}
                  />

                  <Text style={styles.barLabel}>
                    {index === history.length - 1
                      ? 'الحالية'
                      : index === history.length - 2
                      ? 'السابقة'
                      : `قبل ${history.length - 1 - index}`}
                  </Text>

                </View>
              ))}

            </View>
          )}

          <View
            style={[
              styles.noteBox,
              isDecline && { backgroundColor: '#FBE9E5' },
            ]}
          >
            <Text
              style={[
                styles.note,
                isDecline && { color: '#C97670' },
              ]}
            >
              {improvementMessage()}
            </Text>
          </View>

        </View>

        <View style={styles.waves}>
          <View style={styles.blueWave} />
          <View style={styles.greenWave} />
          <View style={styles.yellowWave} />
          <View style={styles.darkWave} />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  logoImage: {
    width: 120,
    height: 140,
    alignSelf: 'center',
    marginBottom: 20,
  },

  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    padding: 20,
    paddingTop: 25,
    paddingBottom: 20,
  },

  successCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#86BF76',
    borderWidth: 8,
    borderColor: '#E5EEDC',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },

  successIcon: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  title: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#354C78',
    textAlign: 'center',
  },

  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
  },

  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },

  card: {
    flex: 1,
    backgroundColor: '#FFFCF8',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E9E2D9',
    padding: 15,
    alignItems: 'center',
  },

  iconBox: {
    width: 45,
    height: 45,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },

  icon: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#354C78',
  },

  number: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#354C78',
    marginBottom: 7,
  },

  label: {
    fontSize: 13,
    color: '#354C78',
    textAlign: 'center',
  },

  improvementCard: {
    backgroundColor: '#FFFCF8',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E9E2D9',
    padding: 18,
    marginTop: 5,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#354C78',
    textAlign: 'right',
  },

  improvement: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#589A59',
    textAlign: 'center',
    marginTop: 15,
  },

  description: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 5,
  },

  chart: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    marginTop: 25,
    marginBottom: 20,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5DED5',
  },

  barColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },

  bar: {
    width: 32,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },

  barValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#589A59',
    marginBottom: 7,
  },

  barLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 9,
  },

  noteBox: {
    backgroundColor: '#E8F2E2',
    padding: 12,
    borderRadius: 12,
    marginTop: 10,
  },

  note: {
    color: '#51894A',
    fontSize: 12,
    textAlign: 'center',
  },

  waves: {
    height: 75,
    marginTop: 20,
    marginHorizontal: -20,
    overflow: 'hidden',
  },

  blueWave: {
    position: 'absolute',
    width: '75%',
    height: 110,
    borderRadius: 100,
    backgroundColor: '#84ACD5',
    left: -40,
    bottom: -55,
    transform: [{ rotate: '15deg' }],
  },

  greenWave: {
    position: 'absolute',
    width: '75%',
    height: 100,
    borderRadius: 100,
    backgroundColor: '#86BF76',
    right: -30,
    bottom: -45,
    transform: [{ rotate: '-15deg' }],
  },

  yellowWave: {
    position: 'absolute',
    width: '65%',
    height: 90,
    borderRadius: 100,
    backgroundColor: '#FBC657',
    right: -40,
    bottom: -60,
  },

  darkWave: {
    position: 'absolute',
    width: '65%',
    height: 90,
    borderRadius: 100,
    backgroundColor: '#4874B4',
    left: -60,
    bottom: -65,
  },

});
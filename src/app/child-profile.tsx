import { router } from 'expo-router';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { auth, db } from '../firebase';

const ages = ['5', '6', '7', '8', '9', '10', '11'];
const stages = ['تمهيدي', 'ابتدائي', 'غير محدد'];

const sensoryOptions = [
  { id: 'sounds', icon: '🔊', title: 'الأصوات العالية' },
  { id: 'visual', icon: '👀', title: 'الازدحام البصري' },
  { id: 'effects', icon: '⚡', title: 'المؤثرات السريعة' },
];

const displayOptions = [
  { id: 'calm', title: 'ألوان هادئة', icon: '🌿' },
  { id: 'contrast', title: 'تباين عالٍ', icon: '◐' },
];

const learningOptions = [
  { id: 'audio', title: 'الصوت', icon: '🔊' },
  { id: 'images', title: 'الصور', icon: '🖼️' },
  { id: 'text', title: 'النصوص', icon: '📝' },
];

const interests = [
  { id: 'cars', title: 'السيارات', icon: '🚗' },
  { id: 'animals', title: 'الحيوانات', icon: '🐘' },
  { id: 'space', title: 'الفضاء', icon: '🚀' },
  { id: 'nature', title: 'الطبيعة', icon: '🌳' },
  { id: 'colors', title: 'الألوان', icon: '🎨' },
  { id: 'games', title: 'الألعاب', icon: '🧩' },
];

const preferences = [
  {
    id: 'visual',
    icon: '👀',
    title: 'عرض بصري مبسّط',
    description: 'صور واضحة وعناصر قليلة لتسهيل التركيز',
  },
  {
    id: 'audio',
    icon: '🔊',
    title: 'دعم صوتي واضح',
    description: 'تعليمات صوتية واضحة وبسرعة مناسبة',
  },
  {
    id: 'break',
    icon: '🌿',
    title: 'الاستراحة الحسية',
    description: 'اقتراح استراحة هادئة عند الحاجة',
  },
  {
    id: 'touch',
    icon: '👆',
    title: 'التفاعل باللمس',
    description: 'التعلم من خلال تحريك الصور والعناصر',
  },
];

export default function ChildProfileScreen() {
  const { mode, setMode, colors: theme } = useTheme();
  const isHighContrast = mode === 'contrast';

  const [childName, setChildName] = useState('');
  const [selectedAge, setSelectedAge] = useState('7');
  const [otherAge, setOtherAge] = useState('');
  const [selectedStage, setSelectedStage] = useState('ابتدائي');
  const [notes, setNotes] = useState('');
  const [sensitivities, setSensitivities] = useState<string[]>([]);
  const [learningMethods, setLearningMethods] = useState<string[]>([
    'audio',
    'images',
  ]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [adaptiveLearning, setAdaptiveLearning] = useState(true);
  const [responseSpeed, setResponseSpeed] = useState('normal');
  const [learningPace, setLearningPace] = useState('gradual');
  const [selectedPreferences, setSelectedPreferences] = useState<string[]>([
    'visual',
    'audio',
    'break',
    'touch',
  ]);

  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState(false);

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
        const snapshot = await getDoc(doc(db, 'users', user.uid, 'children', 'child_001'));
        if (!active) return;
        if (!snapshot.exists()) {
          setMode('calm');
          return;
        }
        const data = snapshot.data();
        setChildName(typeof data.name === 'string' ? data.name : '');
        setNotes(typeof data.notes === 'string' ? data.notes : '');
        if (data.age != null) {
          const age = String(data.age);
          setSelectedAge(ages.includes(age) ? age : 'other');
          setOtherAge(ages.includes(age) ? '' : age);
        }
        if (stages.includes(data.stage)) setSelectedStage(data.stage);
        if (Array.isArray(data.sensitivities)) setSensitivities(data.sensitivities.filter((id: string) => sensoryOptions.some(item => item.id === id)));
        if (Array.isArray(data.learningMethods)) setLearningMethods(data.learningMethods.filter((id: string) => learningOptions.some(item => item.id === id)));
        if (Array.isArray(data.interests)) setSelectedInterests(data.interests.filter((id: string) => interests.some(item => item.id === id)));
        if (Array.isArray(data.preferences)) setSelectedPreferences(data.preferences.filter((id: string) => preferences.some(item => item.id === id)));
        if (typeof data.adaptiveLearning === 'boolean') setAdaptiveLearning(data.adaptiveLearning);
        if (['slow', 'normal', 'fast'].includes(data.responseSpeed)) setResponseSpeed(data.responseSpeed);
        if (['gradual', 'balanced', 'quick'].includes(data.learningPace)) setLearningPace(data.learningPace);
        setMode(data.displayMode === 'contrast' ? 'contrast' : 'calm');
      } catch (error) {
        console.error('Profile loading error:', error);
        if (active) {
          setProfileError(true);
          Alert.alert('تنبيه', 'تعذر استرجاع بيانات الطفل. ارجع وافتح الملف مرة أخرى.');
        }
      } finally {
        if (active) setLoadingProfile(false);
      }
    }
    loadProfile();
    return () => { active = false; };
  }, [setMode]);


  const handleContinue = async () => {
    if (savingRef.current || loadingProfile || profileError) return;

    const user = auth.currentUser;
    if (!user || user.isAnonymous) {
      Alert.alert('تنبيه', 'يرجى تسجيل الدخول بحساب ولي الأمر أولاً');
      return;
    }

    if (!childName.trim()) {
      Alert.alert('تنبيه', 'فضلاً اكتب اسم الطفل أولاً');
      return;
    }

    const age = Number(selectedAge === 'other' ? otherAge : selectedAge);
    if (!Number.isInteger(age) || age < 1 || age > 99) {
      Alert.alert('تنبيه', 'فضلاً أدخل عمرًا صحيحًا');
      return;
    }

    savingRef.current = true;
    setSaving(true);

    try {
      await setDoc(doc(db, 'users', user.uid), {
        updatedAt: serverTimestamp(),
      }, { merge: true });

      await setDoc(
        doc(db, 'users', user.uid, 'children', 'child_001'),
        {
          name: childName.trim(),
          age,
          stage: selectedStage,
          notes: notes.trim(),
          sensitivities,
          displayMode: mode,
          learningMethods,
          interests: selectedInterests,
          adaptiveLearning,
          responseSpeed,
          learningPace,
          preferences: selectedPreferences,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      router.push('/explore');
    } catch {
      Alert.alert(
        'تعذر الحفظ',
        'تحقق من الاتصال بالإنترنت وصلاحيات قاعدة البيانات ثم حاول مرة أخرى.'
      );
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const toggleItem = (
    id: string,
    current: string[],
    setter: (value: string[]) => void
  ) => {
    setter(
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  };

  const ChoiceCard = ({
    title,
    icon,
    selected,
    onPress,
  }: {
    title: string;
    icon?: string;
    selected: boolean;
    onPress: () => void;
  }) => (
    <TouchableOpacity
      style={[
        styles.choiceCard,
        {
          backgroundColor: selected ? theme.selected : theme.card,
          borderColor: selected
            ? theme.border
            : isHighContrast
              ? '#AAB7CC'
              : '#EAE5D9',
          borderWidth: selected ? 2 : 1.5,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {icon && <Text style={styles.choiceIcon}>{icon}</Text>}

      <Text
        style={[
          styles.choiceText,
          {
            color: selected ? theme.selectedText : theme.text,
            fontWeight: selected ? 'bold' : 'normal',
          },
        ]}
      >
        {title}
      </Text>

      <View
        style={[
          styles.checkbox,
          {
            backgroundColor: selected ? theme.selected : theme.card,
            borderColor: selected ? theme.border : theme.text,
          },
        ]}
      >
        {selected && <Text style={styles.checkMark}>✓</Text>}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.decorations}>
          <Text style={[styles.decorationStar, { color: theme.decoration }]}>
            ✦
          </Text>
          <Text style={[styles.decorationCloud, { color: theme.decoration }]}>
            ☁
          </Text>
          <Text style={[styles.decorationSmallStar, { color: theme.decoration }]}>
            ✧
          </Text>
        </View>

        <View style={styles.progressHeader}>
          <Text style={[styles.stepText, { color: theme.text }]}>
            تهيئة ملف الطفل 🌱
          </Text>

          <View
            style={[
              styles.progressBackground,
              { backgroundColor: isHighContrast ? '#E0E5EF' : '#E8E9DA' },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                { backgroundColor: theme.progress },
              ]}
            />
          </View>
        </View>

        <View style={styles.logoContainer}>
          <Image
            source={require('../../assets/images/madarek_logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        <View
          pointerEvents={loadingProfile || saving ? 'none' : 'auto'}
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
              { backgroundColor: theme.badge },
            ]}
          >
            <Text style={[styles.welcomeBadgeText, { color: theme.text }]}>
              🌈 رحلة تعلم ممتعة تبدأ هنا
            </Text>
          </View>

          <Text style={[styles.title, { color: theme.text }]}>
            إعداد ملف الطفل
          </Text>

          <Text style={[styles.intro, { color: theme.secondaryText }]}>
            خلّينا نتعرف على طفلك ونجهز له تجربة تعلم تناسب احتياجاته واهتماماته.
          </Text>

          {/* البيانات الأساسية */}
          <View
            style={[
              styles.section,
              { borderTopColor: isHighContrast ? '#AAB7CC' : '#EEE9DE' },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              👦 البيانات الأساسية
            </Text>

            <Text style={[styles.label, { color: theme.text }]}>
              اسم الطفل
            </Text>

            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.input,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
              placeholder="اكتب اسم الطفل"
              placeholderTextColor={isHighContrast ? '#66758F' : '#A5A294'}
              value={childName}
              onChangeText={setChildName}
              textAlign="right"
            />

            <Text style={[styles.label, { color: theme.text }]}>
              عمر الطفل
            </Text>

            <View style={styles.agesContainer}>
              {ages.map((age) => (
                <TouchableOpacity
                  key={age}
                  style={[
                    styles.ageButton,
                    {
                      backgroundColor:
                        selectedAge === age ? theme.selected : theme.soft,
                      borderColor: theme.border,
                    },
                  ]}
                  onPress={() => setSelectedAge(age)}
                >
                  <Text
                    style={[
                      styles.ageText,
                      {
                        color:
                          selectedAge === age
                            ? theme.selectedText
                            : theme.text,
                      },
                    ]}
                  >
                    {age}
                  </Text>
                </TouchableOpacity>
              ))}

              <TouchableOpacity
                style={[
                  styles.otherAgeButton,
                  {
                    backgroundColor:
                      selectedAge === 'other' ? theme.selected : theme.soft,
                    borderColor: theme.border,
                  },
                ]}
                onPress={() => setSelectedAge('other')}
              >
                <Text
                  style={[
                    styles.otherAgeText,
                    {
                      color:
                        selectedAge === 'other'
                          ? theme.selectedText
                          : theme.text,
                    },
                  ]}
                >
                  آخر
                </Text>
              </TouchableOpacity>
            </View>

            {selectedAge === 'other' && (
              <TextInput
                style={[
                  styles.input,
                  styles.otherAgeInput,
                  {
                    backgroundColor: theme.input,
                    borderColor: theme.border,
                    color: theme.text,
                  },
                ]}
                placeholder="اكتب عمر الطفل"
                placeholderTextColor={isHighContrast ? '#66758F' : '#A5A294'}
                value={otherAge}
                onChangeText={(value) =>
                  setOtherAge(value.replace(/[^0-9]/g, ''))
                }
                keyboardType="number-pad"
                textAlign="right"
                maxLength={2}
              />
            )}

            <Text style={[styles.label, { color: theme.text }]}>
              المرحلة المناسبة
            </Text>

            <View style={styles.wrapContainer}>
              {stages.map((stage) => (
                <TouchableOpacity
                  key={stage}
                  style={[
                    styles.smallOption,
                    {
                      backgroundColor:
                        selectedStage === stage ? theme.selected : theme.soft,
                      borderColor: theme.border,
                    },
                  ]}
                  onPress={() => setSelectedStage(stage)}
                >
                  <Text
                    style={[
                      styles.smallOptionText,
                      {
                        color:
                          selectedStage === stage
                            ? theme.selectedText
                            : theme.text,
                        fontWeight: selectedStage === stage ? 'bold' : 'normal',
                      },
                    ]}
                  >
                    {stage}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.label, { color: theme.text }]}>
              ملاحظات عامة (اختياري)
            </Text>

            <TextInput
              style={[
                styles.input,
                styles.notesInput,
                {
                  backgroundColor: theme.input,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
              placeholder="اكتب أي ملاحظات تساعدنا نفهم احتياجات الطفل..."
              placeholderTextColor={isHighContrast ? '#66758F' : '#A5A294'}
              value={notes}
              onChangeText={setNotes}
              textAlign="right"
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* الملف الحسي */}
          <View
            style={[
              styles.section,
              { borderTopColor: isHighContrast ? '#AAB7CC' : '#EEE9DE' },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              🌿 الملف الحسي
            </Text>

            <Text style={[styles.sectionDescription, { color: theme.secondaryText }]}>
              هل توجد أشياء قد تزعج الطفل أثناء التعلم؟ يمكنك اختيار أكثر من خيار.
            </Text>

            {sensoryOptions.map((item) => (
              <ChoiceCard
                key={item.id}
                title={item.title}
                icon={item.icon}
                selected={sensitivities.includes(item.id)}
                onPress={() =>
                  toggleItem(item.id, sensitivities, setSensitivities)
                }
              />
            ))}
          </View>

          {/* تفضيلات العرض */}
          <View
            style={[
              styles.section,
              { borderTopColor: isHighContrast ? '#AAB7CC' : '#EEE9DE' },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              🎨 تفضيلات العرض
            </Text>

            <Text style={[styles.sectionDescription, { color: theme.secondaryText }]}>
              ما نوع العرض الذي يناسب طفلك أكثر؟
            </Text>

            <Text style={[styles.label, { color: theme.text }]}>
              الألوان
            </Text>

            {displayOptions.map((item) => (
              <ChoiceCard
                key={item.id}
                title={item.title}
                icon={item.icon}
                selected={mode === item.id}
                onPress={() =>
                  setMode(item.id === 'contrast' ? 'contrast' : 'calm')
                }
              />
            ))}

            <Text style={[styles.label, { color: theme.text }]}>
              طريقة تقديم المحتوى
            </Text>

            <Text style={[styles.hint, { color: theme.secondaryText }]}>
              يمكن اختيار أكثر من طريقة
            </Text>

            {learningOptions.map((item) => (
              <ChoiceCard
                key={item.id}
                title={item.title}
                icon={item.icon}
                selected={learningMethods.includes(item.id)}
                onPress={() =>
                  toggleItem(item.id, learningMethods, setLearningMethods)
                }
              />
            ))}
          </View>

          {/* اهتمامات الطفل */}
          <View
            style={[
              styles.section,
              { borderTopColor: isHighContrast ? '#AAB7CC' : '#EEE9DE' },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              ⭐ اهتمامات الطفل
            </Text>

            <Text style={[styles.sectionDescription, { color: theme.secondaryText }]}>
              اختر الأشياء التي يحبها الطفل لنستخدمها في الأنشطة والرموز التفاعلية.
            </Text>

            <View style={styles.interestsGrid}>
              {interests.map((item) => {
                const selected = selectedInterests.includes(item.id);

                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.interestCard,
                      {
                        backgroundColor: selected
                          ? theme.selected
                          : theme.card,
                        borderColor: selected
                          ? theme.border
                          : isHighContrast
                            ? '#AAB7CC'
                            : '#EAE5D9',
                      },
                    ]}
                    onPress={() =>
                      toggleItem(item.id, selectedInterests, setSelectedInterests)
                    }
                  >
                    <Text style={styles.interestIcon}>{item.icon}</Text>

                    <Text
                      style={[
                        styles.interestText,
                        {
                          color: selected ? theme.selectedText : theme.text,
                          fontWeight: selected ? 'bold' : 'normal',
                        },
                      ]}
                    >
                      {item.title}
                    </Text>

                    {selected && (
                      <Text
                        style={[
                          styles.interestCheck,
                          { color: theme.selectedText },
                        ]}
                      >
                        ✓
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* أسلوب البداية المفضل */}
          <View
            style={[
              styles.section,
              { borderTopColor: isHighContrast ? '#AAB7CC' : '#EEE9DE' },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              📚 أسلوب البداية المفضل
            </Text>

            <Text style={[styles.sectionDescription, { color: theme.secondaryText }]}>
              اختاري الأساليب التي ترغبين أن يبدأ التطبيق بها.
            </Text>

            {preferences.map((item) => (
              <ChoiceCard
                key={item.id}
                title={item.title}
                icon={item.icon}
                selected={selectedPreferences.includes(item.id)}
                onPress={() =>
                  toggleItem(item.id, selectedPreferences, setSelectedPreferences)
                }
              />
            ))}
          </View>

          {/* إعداد التعلم التكيفي */}
          <View
            style={[
              styles.section,
              { borderTopColor: isHighContrast ? '#AAB7CC' : '#EEE9DE' },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              ⚙️ إعداد التعلم التكيفي
            </Text>

            <View
              style={[
                styles.adaptiveCard,
                {
                  backgroundColor: theme.soft,
                  borderColor: theme.border,
                },
              ]}
            >
              <View style={styles.adaptiveTextContainer}>
                <Text style={[styles.adaptiveTitle, { color: theme.text }]}>
                  تفعيل التعلم التكيفي
                </Text>

                <Text style={[styles.adaptiveDescription, { color: theme.secondaryText }]}>
                  يساعد التطبيق على تعديل الأنشطة حسب استجابة الطفل وتقدمه.
                </Text>
              </View>

              <Switch
                value={adaptiveLearning}
                onValueChange={setAdaptiveLearning}
                trackColor={{
                  false: '#D8D5C9',
                  true: theme.button,
                }}
                thumbColor="#FFFFFF"
              />
            </View>

            {adaptiveLearning && (
              <>
                <Text style={[styles.label, { color: theme.text }]}>
                  سرعة الاستجابة
                </Text>

                <View style={styles.wrapContainer}>
                  {[
                    { id: 'slow', title: 'هادئة' },
                    { id: 'normal', title: 'متوسطة' },
                    { id: 'fast', title: 'سريعة' },
                  ].map((item) => (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.smallOption,
                        {
                          backgroundColor:
                            responseSpeed === item.id
                              ? theme.selected
                              : theme.soft,
                          borderColor: theme.border,
                        },
                      ]}
                      onPress={() => setResponseSpeed(item.id)}
                    >
                      <Text
                        style={[
                          styles.smallOptionText,
                          {
                            color:
                              responseSpeed === item.id
                                ? theme.selectedText
                                : theme.text,
                            fontWeight:
                              responseSpeed === item.id ? 'bold' : 'normal',
                          },
                        ]}
                      >
                        {item.title}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={[styles.label, { color: theme.text }]}>
                  وتيرة التدرج في التعلم
                </Text>

                <View style={styles.wrapContainer}>
                  {[
                    { id: 'gradual', title: 'تدريجي' },
                    { id: 'balanced', title: 'متوازن' },
                    { id: 'quick', title: 'أسرع' },
                  ].map((item) => (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.smallOption,
                        {
                          backgroundColor:
                            learningPace === item.id
                              ? theme.selected
                              : theme.soft,
                          borderColor: theme.border,
                        },
                      ]}
                      onPress={() => setLearningPace(item.id)}
                    >
                      <Text
                        style={[
                          styles.smallOptionText,
                          {
                            color:
                              learningPace === item.id
                                ? theme.selectedText
                                : theme.text,
                            fontWeight:
                              learningPace === item.id ? 'bold' : 'normal',
                          },
                        ]}
                      >
                        {item.title}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}
          </View>

          {/* زر المتابعة */}
          <TouchableOpacity
            style={[
              styles.button,
              {
                backgroundColor: theme.button,
                shadowColor: theme.button,
              },
            ]}
            onPress={handleContinue}
            disabled={saving || loadingProfile || profileError}
            activeOpacity={0.85}
          >
            <Text style={styles.buttonText}>
              {loadingProfile ? 'جارٍ استرجاع البيانات...' : profileError ? 'تعذر استرجاع البيانات' : saving ? 'جارٍ حفظ البيانات...' : 'متابعة ←'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.replace('/login')}
          >
            <Text style={[styles.backText, { color: theme.text }]}>
              رجوع ←
            </Text>
          </TouchableOpacity>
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
    flexGrow: 1,
    padding: 22,
    paddingTop: 12,
  },
  decorations: {
    height: 28,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  decorationStar: {
    fontSize: 23,
  },
  decorationCloud: {
    fontSize: 26,
  },
  decorationSmallStar: {
    fontSize: 19,
  },
  progressHeader: {
    marginBottom: 20,
  },
  stepText: {
    textAlign: 'right',
    fontSize: 13,
    marginBottom: 8,
    fontWeight: '600',
  },
  progressBackground: {
    height: 7,
    borderRadius: 10,
    overflow: 'hidden',
  },
  progressFill: {
    width: '50%',
    height: '100%',
    borderRadius: 10,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  logo: {
    width: 220,
    height: 130,
  },
  card: {
    borderRadius: 25,
    padding: 22,
    borderWidth: 1,
    elevation: 2,
  },
  welcomeBadge: {
    alignSelf: 'flex-end',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 13,
  },
  welcomeBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'right',
  },
  intro: {
    fontSize: 13,
    textAlign: 'right',
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 10,
  },
  section: {
    marginTop: 25,
    paddingTop: 20,
    borderTopWidth: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'right',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 12,
    textAlign: 'right',
    lineHeight: 20,
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'right',
    marginBottom: 10,
    marginTop: 15,
  },
  input: {
    borderRadius: 13,
    padding: 15,
    borderWidth: 1,
    fontSize: 14,
  },
  notesInput: {
    height: 90,
  },
  agesContainer: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 5,
    flexWrap: 'wrap',
    gap: 6,
  },
  ageButton: {
    width: 38,
    height: 38,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ageText: {
    fontSize: 14,
    fontWeight: '600',
  },
  otherAgeButton: {
    minWidth: 48,
    height: 38,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 9,
  },
  otherAgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  otherAgeInput: {
    marginTop: 12,
  },
  wrapContainer: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 9,
  },
  smallOption: {
    paddingVertical: 10,
    paddingHorizontal: 17,
    borderRadius: 13,
    borderWidth: 1,
  },
  smallOptionText: {
    fontSize: 13,
  },
  choiceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 15,
    padding: 13,
    marginBottom: 9,
    gap: 10,
  },
  choiceIcon: {
    fontSize: 21,
  },
  choiceText: {
    flex: 1,
    fontSize: 13,
    textAlign: 'right',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  interestsGrid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  interestCard: {
    width: '47%',
    minHeight: 85,
    borderRadius: 17,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    gap: 5,
  },
  interestIcon: {
    fontSize: 25,
  },
  interestText: {
    fontSize: 13,
  },
  interestCheck: {
    position: 'absolute',
    top: 7,
    right: 9,
    fontWeight: 'bold',
  },
  adaptiveCard: {
    borderRadius: 17,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
    borderWidth: 1,
  },
  adaptiveTextContainer: {
    flex: 1,
  },
  adaptiveTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'right',
  },
  adaptiveDescription: {
    fontSize: 11,
    textAlign: 'right',
    marginTop: 6,
    lineHeight: 18,
  },
  hint: {
    fontSize: 11,
    textAlign: 'right',
    marginBottom: 10,
  },
  button: {
    padding: 16,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 30,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 7,
    elevation: 3,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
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
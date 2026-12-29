import { router } from 'expo-router';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SignupScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.decorationTop}>
            <Text style={styles.star}>✦</Text>
          </View>

          <View style={styles.logoContainer}>
            <Image
              source={require('../../assets/images/madarek_logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.slogan}>
              نتعلّم بطريقتنا، ونوسّع مداركنا
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.title}>إنشاء حساب جديد</Text>
            <Text style={styles.description}>
              انضم إلى مدارك وابدأ رحلة تعلّم ممتعة لطفلك 🌱
            </Text>

            <Text style={styles.label}>الاسم الكامل</Text>
            <TextInput
              style={styles.input}
              placeholder="اكتب الاسم الكامل"
              placeholderTextColor="#A3A6AE"
              textAlign="right"
            />

            <Text style={styles.label}>
              رقم الجوال أو البريد الإلكتروني
            </Text>
            <TextInput
              style={styles.input}
              placeholder="05xxxxxxxx أو name@email.com"
              placeholderTextColor="#A3A6AE"
              autoCapitalize="none"
              autoCorrect={false}
              textAlign="right"
            />

            <Text style={styles.label}>كلمة المرور</Text>
            <TextInput
              style={styles.input}
              placeholder="أدخل كلمة المرور"
              placeholderTextColor="#A3A6AE"
              secureTextEntry
              textAlign="right"
            />

            <Text style={styles.label}>تأكيد كلمة المرور</Text>
            <TextInput
              style={styles.input}
              placeholder="أعد إدخال كلمة المرور"
              placeholderTextColor="#A3A6AE"
              secureTextEntry
              textAlign="right"
            />

            <TouchableOpacity
              style={styles.button}
              activeOpacity={0.85}
              onPress={() => router.push('/child-profile')}
            >
              <Text style={styles.buttonText}>إنشاء حساب</Text>
              <Text style={styles.buttonArrow}>←</Text>
            </TouchableOpacity>

            <View style={styles.footerContainer}>
              <Text style={styles.footer}>
                لديك حساب بالفعل؟
              </Text>
              <TouchableOpacity onPress={() => router.replace('/')}>
                <Text style={styles.link}> سجّل الدخول</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.bottomText}>
            🌱 لكل طفل مداركه .. وطريقته في التعلم
          </Text>

          <View style={styles.decorationBottom}>
            <Text style={styles.star}>✦</Text>
            <Text style={styles.leaf}>🌱</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#FFF8EE',
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 30,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 27,
  },
  logo: {
    width: 175,
    height: 115,
  },
  slogan: {
    fontSize: 15,
    color: '#536889',
    marginTop: 5,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    paddingHorizontal: 23,
    paddingVertical: 30,
    borderWidth: 1,
    borderColor: '#F0E9DF',
    elevation: 3,
    shadowColor: '#B9A991',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#1E355E',
    textAlign: 'right',
    marginBottom: 9,
  },
  description: {
    fontSize: 14,
    color: '#8993A5',
    textAlign: 'right',
    marginBottom: 22,
    lineHeight: 24,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    color: '#29436D',
    textAlign: 'right',
    marginBottom: 9,
    marginTop: 17,
  },
  input: {
    backgroundColor: '#FAF9F6',
    borderRadius: 17,
    paddingHorizontal: 17,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: '#EAE5DD',
    fontSize: 15,
    color: '#263D63',
    minHeight: 57,
  },
  button: {
    backgroundColor: '#294577',
    paddingVertical: 19,
    paddingHorizontal: 20,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginTop: 30,
    elevation: 2,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  buttonArrow: {
    color: '#FFFFFF',
    fontSize: 20,
    position: 'absolute',
    left: 22,
  },
  footerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 25,
  },
  footer: {
    color: '#858D9B',
    fontSize: 14,
  },
  link: {
    color: '#399B75',
    fontWeight: 'bold',
    fontSize: 14,
  },
  bottomText: {
    textAlign: 'center',
    color: '#9299A8',
    marginTop: 25,
    fontSize: 13,
  },
  decorationTop: {
    position: 'absolute',
    top: 15,
    right: 25,
  },
  decorationBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingHorizontal: 8,
  },
  star: {
    color: '#F3B83F',
    fontSize: 25,
  },
  leaf: {
    fontSize: 25,
  },
});
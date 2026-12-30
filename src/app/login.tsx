import { router } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDocFromServer } from 'firebase/firestore';
import { useState } from 'react';
import { auth, db } from '../firebase';

import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (loading) return;

    if (!email.trim() || !password) {
      Alert.alert('تنبيه', 'يرجى إدخال البريد الإلكتروني وكلمة المرور');
      return;
    }

    setLoading(true);

    try {
      const result = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      const childRef = doc(
        db,
        'users',
        result.user.uid,
        'children',
        'child_001'
      );

      const childSnap = await getDocFromServer(childRef);

      if (childSnap.exists()) {
        router.replace('/explore');
      } else {
        router.replace('/child-profile');
      }

    } catch (error: any) {
      let message = 'تعذر تسجيل الدخول، حاول مرة أخرى';

      switch (error.code) {
        case 'auth/invalid-email':
          message = 'البريد الإلكتروني غير صحيح';
          break;

        case 'auth/user-not-found':
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
          message = 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
          break;

        case 'auth/network-request-failed':
        case 'unavailable':
          message = 'تحقق من الاتصال بالإنترنت';
          break;

        case 'auth/too-many-requests':
          message = 'محاولات كثيرة، حاول لاحقًا';
          break;

        case 'permission-denied':
          message = 'تعذر الوصول إلى ملف الطفل';
          break;
      }

      Alert.alert('خطأ', message);

    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* زر الرجوع */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.replace('/welcome')}
          activeOpacity={0.8}
        >
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>

        {/* الشعار */}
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

        {/* الطفل والهضبة */}
        <View style={styles.childScene}>
          <View style={styles.sun} />
          <View style={styles.sunRay1} />
          <View style={styles.sunRay2} />
          <View style={styles.sunRay3} />

          <Text style={styles.star1}>✦</Text>
          <Text style={styles.star2}>✧</Text>
          <Text style={styles.star3}>✦</Text>
          <Text style={styles.star4}>✧</Text>

          <View style={styles.backHill} />
          <View style={styles.frontHill} />

          <Image
            source={require('../../assets/images/madarek_child.png.jpeg.png')}
            style={styles.child}
            resizeMode="contain"
          />
        </View>

        {/* بطاقة تسجيل الدخول */}
        <View style={styles.card}>
          <Text style={styles.title}>مرحبًا بك في مدارك</Text>

          <Text style={styles.subtitle}>
            سجّل الدخول لمتابعة رحلة التعلم
          </Text>

          <Text style={styles.label}>
            البريد الإلكتروني
          </Text>

          <TextInput
            style={styles.input}
            placeholder="name@email.com"
            placeholderTextColor="#9299A8"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textAlign="right"
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>كلمة المرور</Text>

          <TextInput
            style={styles.input}
            placeholder="أدخل كلمة المرور"
            placeholderTextColor="#9299A8"
            secureTextEntry
            textAlign="right"
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity
            style={[
              styles.button,
              loading && { opacity: 0.6 }
            ]}
            onPress={handleLogin}
            activeOpacity={0.8}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'جارٍ تسجيل الدخول...' : 'تسجيل الدخول'}
            </Text>
          </TouchableOpacity>

          <View style={styles.footerContainer}>
            <Text style={styles.footer}>ما عندك حساب؟ </Text>

            <TouchableOpacity
              onPress={() => router.push('/signup')}
            >
              <Text style={styles.link}>إنشاء حساب جديد</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* الموجات والهضاب السفلية */}
        <View style={styles.bottomScene}>
          <View style={styles.bottomHill} />
          <View style={styles.waveBack} />
          <View style={styles.waveFront} />

          <Text style={styles.leaf}>🌱</Text>

          <Text style={styles.bottomText}>
            لكل طفل مداركه .. وطريقته في التعلم
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F3EB',
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 0,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#EAEFE7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 5,
  },

  backArrow: {
    fontSize: 34,
    color: '#263F70',
    lineHeight: 38,
    marginTop: -4,
  },

  logoContainer: {
    alignItems: 'center',
    marginBottom: 5,
  },

  logo: {
    width: 175,
    height: 105,
  },

  slogan: {
    fontSize: 15,
    color: '#52617D',
    marginTop: 3,
  },

  childScene: {
    height: 195,
    position: 'relative',
    overflow: 'hidden',
    marginBottom: 12,
  },

  sun: {
    position: 'absolute',
    width: 85,
    height: 85,
    borderRadius: 50,
    backgroundColor: '#FFE49A',
    top: 15,
    right: 75,
    opacity: 0.8,
  },

  sunRay1: {
    position: 'absolute',
    width: 5,
    height: 17,
    borderRadius: 5,
    backgroundColor: '#F5C65C',
    top: 0,
    right: 115,
  },

  sunRay2: {
    position: 'absolute',
    width: 5,
    height: 17,
    borderRadius: 5,
    backgroundColor: '#F5C65C',
    top: 28,
    right: 165,
    transform: [{ rotate: '-55deg' }],
  },

  sunRay3: {
    position: 'absolute',
    width: 5,
    height: 17,
    borderRadius: 5,
    backgroundColor: '#F5C65C',
    top: 28,
    right: 62,
    transform: [{ rotate: '55deg' }],
  },

  star1: {
    position: 'absolute',
    top: 25,
    left: 45,
    fontSize: 25,
    color: '#F5BF48',
  },

  star2: {
    position: 'absolute',
    top: 80,
    left: 95,
    fontSize: 20,
    color: '#E8A94C',
  },

  star3: {
    position: 'absolute',
    top: 12,
    right: 20,
    fontSize: 23,
    color: '#F5BF48',
  },

  star4: {
    position: 'absolute',
    top: 100,
    right: 25,
    fontSize: 20,
    color: '#F3A96A',
  },

  backHill: {
    position: 'absolute',
    bottom: -75,
    left: -65,
    width: 340,
    height: 150,
    borderRadius: 180,
    backgroundColor: '#D8E8C9',
    transform: [{ rotate: '-8deg' }],
  },

  frontHill: {
    position: 'absolute',
    bottom: -90,
    right: -100,
    width: 370,
    height: 150,
    borderRadius: 190,
    backgroundColor: '#B7D6A7',
    transform: [{ rotate: '8deg' }],
  },

  child: {
    position: 'absolute',
    width: 205,
    height: 195,
    right: 35,
    bottom: 0,
    zIndex: 2,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 27,
    padding: 25,
    borderWidth: 1,
    borderColor: '#E8EDF5',
    elevation: 3,
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#172B4D',
    textAlign: 'right',
    marginBottom: 8,
  },

  subtitle: {
    fontSize: 13,
    color: '#777F8D',
    textAlign: 'right',
    marginBottom: 15,
  },

  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#263D63',
    textAlign: 'right',
    marginBottom: 9,
    marginTop: 15,
  },

  input: {
    backgroundColor: '#F7F9FC',
    borderRadius: 15,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E1E7F0',
    fontSize: 15,
  },

  button: {
    backgroundColor: '#263F70',
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 30,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },

  footerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 25,
  },

  footer: {
    color: '#777F8D',
    fontSize: 14,
  },

  link: {
    color: '#279B70',
    fontWeight: 'bold',
    fontSize: 14,
  },

  bottomScene: {
    height: 130,
    marginHorizontal: -24,
    marginTop: 15,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },

  bottomHill: {
    position: 'absolute',
    width: '115%',
    height: 100,
    bottom: -55,
    left: -20,
    borderRadius: 100,
    backgroundColor: '#D8E8C9',
  },

  waveBack: {
    position: 'absolute',
    width: '120%',
    height: 85,
    bottom: -52,
    left: -35,
    borderRadius: 100,
    backgroundColor: '#A9D1D9',
    transform: [{ rotate: '-5deg' }],
  },

  waveFront: {
    position: 'absolute',
    width: '120%',
    height: 75,
    bottom: -58,
    right: -40,
    borderRadius: 100,
    backgroundColor: '#77B6C8',
    transform: [{ rotate: '5deg' }],
  },

  leaf: {
    fontSize: 19,
    marginBottom: 7,
  },

  bottomText: {
    color: '#9299A8',
    fontSize: 13,
    textAlign: 'center',
  },
});
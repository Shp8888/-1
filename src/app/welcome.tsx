import { router } from 'expo-router';
import {
    Image,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function WelcomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.stars}>
          <Text style={styles.star}>✦</Text>
          <Text style={styles.starTwo}>✧</Text>
          <Text style={styles.starThree}>✦</Text>
        </View>

        <Image
          source={require('../../assets/images/madarek_logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />

        <Text style={styles.slogan}>
          نتعلّم بطريقتنا.. ونوسّع مداركنا
        </Text>

        <View style={styles.illustrationArea}>
          {/* الشمس وأشعتها */}
          <View style={styles.sun}>
            <View style={[styles.ray, styles.rayTop]} />
            <View style={[styles.ray, styles.rayBottom]} />
            <View style={[styles.ray, styles.rayLeft]} />
            <View style={[styles.ray, styles.rayRight]} />
            <View style={[styles.ray, styles.rayTopLeft]} />
            <View style={[styles.ray, styles.rayTopRight]} />
            <View style={[styles.ray, styles.rayBottomLeft]} />
            <View style={[styles.ray, styles.rayBottomRight]} />
            <View style={styles.sunCircle} />
          </View>

          <View style={styles.hillBack} />
          <View style={styles.hillFront} />

          {/* صورة الطفل */}
          <Image
            source={require('../../assets/images/madarek_childd.png')}
            style={styles.child}
            resizeMode="contain"
          />

          <View style={styles.waveOne} />
          <View style={styles.waveTwo} />
        </View>

        <View style={styles.buttons}>
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => router.push('/login')}
            activeOpacity={0.85}
          >
            <Text style={styles.loginText}>تسجيل الدخول</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.signupButton}
            onPress={() => router.push('/signup')}
            activeOpacity={0.85}
          >
            <Text style={styles.signupText}>إنشاء حساب جديد</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.bottomText}>
          لكل طفل مداركه.. ولكل رحلة بداية 🌱
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F3EB',
  },
  content: {
    flex: 1,
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingVertical: 15,
    overflow: 'hidden',
  },
  stars: {
    position: 'absolute',
    width: '100%',
    height: 250,
  },
  star: {
    position: 'absolute',
    top: 35,
    left: 35,
    color: '#D6AD65',
    fontSize: 27,
  },
  starTwo: {
    position: 'absolute',
    top: 100,
    left: 30,
    color: '#D6AD65',
    fontSize: 24,
  },
  starThree: {
    position: 'absolute',
    top: 175,
    right: 55,
    color: '#D6AD65',
    fontSize: 17,
  },
  logo: {
    width: 205,
    height: 115,
    marginTop: 10,
  },
  slogan: {
    color: '#263F70',
    fontSize: 17,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: -15,
  },
  illustrationArea: {
    width: '100%',
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },

  // الشمس
  sun: {
    position: 'absolute',
    top: 12,
    right: 35,
    width: 90,
    height: 90,
    zIndex: 1,
  },
  sunCircle: {
    position: 'absolute',
    width: 58,
    height: 58,
    borderRadius: 35,
    backgroundColor: '#F3D58B',
    top: 16,
    left: 16,
  },
  ray: {
    position: 'absolute',
    width: 6,
    height: 17,
    borderRadius: 5,
    backgroundColor: '#E6BC69',
  },
  rayTop: {
    top: 0,
    left: 42,
  },
  rayBottom: {
    bottom: 0,
    left: 42,
  },
  rayLeft: {
    left: 0,
    top: 37,
    transform: [{ rotate: '90deg' }],
  },
  rayRight: {
    right: 0,
    top: 37,
    transform: [{ rotate: '90deg' }],
  },
  rayTopLeft: {
    top: 9,
    left: 12,
    transform: [{ rotate: '-45deg' }],
  },
  rayTopRight: {
    top: 9,
    right: 12,
    transform: [{ rotate: '45deg' }],
  },
  rayBottomLeft: {
    bottom: 9,
    left: 12,
    transform: [{ rotate: '45deg' }],
  },
  rayBottomRight: {
    bottom: 9,
    right: 12,
    transform: [{ rotate: '-45deg' }],
  },

  // الطفل
  child: {
    width: 270,
    height: 270,
    zIndex: 3,
    marginTop: 10,
  },

  // التلال والموجات
  hillBack: {
    position: 'absolute',
    bottom: 45,
    left: -55,
    width: 260,
    height: 150,
    borderRadius: 130,
    backgroundColor: '#C6D5B8',
    transform: [{ rotate: '-12deg' }],
  },
  hillFront: {
    position: 'absolute',
    bottom: 30,
    right: -65,
    width: 280,
    height: 145,
    borderRadius: 140,
    backgroundColor: '#A9C5A5',
    transform: [{ rotate: '12deg' }],
  },
  waveOne: {
    position: 'absolute',
    bottom: -65,
    left: -40,
    width: '120%',
    height: 110,
    borderRadius: 100,
    backgroundColor: '#A8C9D0',
    transform: [{ rotate: '-4deg' }],
  },
  waveTwo: {
    position: 'absolute',
    bottom: -90,
    right: -30,
    width: '110%',
    height: 100,
    borderRadius: 100,
    backgroundColor: '#7FAEBB',
    transform: [{ rotate: '5deg' }],
  },

  // الأزرار
  buttons: {
    width: '100%',
    gap: 13,
    marginTop: 5,
  },
  loginButton: {
    backgroundColor: '#263F70',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  loginText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  signupButton: {
    backgroundColor: '#E6EDE2',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C9D8C4',
  },
  signupText: {
    color: '#263F70',
    fontSize: 16,
    fontWeight: 'bold',
  },
  bottomText: {
    color: '#8A9588',
    fontSize: 12,
    marginTop: 5,
  },
});
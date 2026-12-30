import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Image,
    SafeAreaView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

export default function BreakScreen() {
  const [seconds, setSeconds] = useState(30);
  const [finished, setFinished] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((previous) => {
        if (previous <= 1) {
          clearInterval(timer);
          setFinished(true);

          if (router.canGoBack()) {
            setTimeout(() => router.back(), 1000);
          }

          return 0;
        }

        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>

       <Image
  source={require('../../assets/logo.png')}
  style={{
    width: 120,
    height: 140,
    marginBottom: 5,
  }}
  resizeMode="contain"
/>
        <Image
       source={require('../../assets/star.png')}
       style={styles.starImage}
       resizeMode="contain"
/>

        <Text style={styles.title}>
          {finished ? 'أحسنت!' : 'وقت الاستراحة'}
        </Text>

        <Text style={styles.message}>
          {finished
            ? 'استعد لنكمل التعلم!'
            : 'خذ نفسًا عميقًا واستمتع بلحظة هدوء'}
        </Text>

        <View style={styles.timerCircle}>
          <Text style={styles.timer}>{seconds}</Text>
          <Text style={styles.seconds}>ثانية</Text>
        </View>

        <View style={styles.footerBox}>
          <Text style={styles.footer}>أنت تقوم بعمل رائع</Text>
          <Text style={styles.footerStar}>✦</Text>
        </View>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EDF5FC',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 25,
  },
  brand: {
    fontSize: 29,
    fontWeight: 'bold',
    color: '#354C78',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 13,
    color: '#8294B5',
    marginBottom: 35,
  },
  starBox: {
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: '#DCE9F8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 25,
  },
  starCircle: {
    width: 230,
    height: 230,
     marginBottom: 25,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 7,
    shadowColor: '#7894BC',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
  },
  star: {
    fontSize: 92,
    color: '#EFC96F',
  },
  sparkle: {
    position: 'absolute',
    top: 18,
    right: 17,
  },
  sparkleText: {
    fontSize: 24,
    color: '#A9B8E5',
  },
  title: {
    fontSize: 29,
    fontWeight: 'bold',
    color: '#354C78',
    marginBottom: 12,
  },
  message: {
    fontSize: 16,
    color: '#788BAA',
    textAlign: 'center',
    marginBottom: 30,
  },
  timerCircle: {
    width: 125,
    height: 125,
    borderRadius: 65,
    backgroundColor: '#E8E8FA',
    borderWidth: 5,
    borderColor: '#B7B9E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timer: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#565F9A',
  },
  seconds: {
    fontSize: 14,
    color: '#7C82B1',
  },
  footerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 35,
    backgroundColor: '#FFFFFF',
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: 25,
  },
  footer: {
    fontSize: 16,
    color: '#526B91',
    fontWeight: '600',
  },
  footerStar: {
    color: '#E9BE69',
    fontSize: 19,
    marginLeft: 8,
  },

  starImage: {
  width: 230,
  height: 230,
  marginBottom: 25,
},
});
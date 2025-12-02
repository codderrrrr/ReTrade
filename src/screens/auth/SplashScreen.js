import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, Dimensions, StyleSheet, Text, View } from 'react-native';

const { width, height } = Dimensions.get('window');

export default function SplashScreen() {
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    setTimeout(() => {
      router.replace('/login');
    }, 2000);
  }, []);

  return (
    <LinearGradient
      colors={['#667eea', '#764ba2', '#f093fb']}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      {/* Decorative circles */}
      <View style={styles.circle1} />
      <View style={styles.circle2} />
      <View style={styles.circle3} />

      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }, { translateY: slideAnim }],
          },
        ]}
      >
        {/* Icon Container */}
        <View style={styles.iconContainer}>
          <View style={styles.houseIcon}>
            <View style={styles.roof} />
            <View style={styles.houseBody}>
              <View style={styles.door} />
              <View style={styles.window} />
              <View style={styles.window2} />
            </View>
          </View>
        </View>

        <Text style={styles.title}>EstateHub</Text>
        <Text style={styles.subtitle}>Find Your Dream Home</Text>

        <ActivityIndicator
          size="large"
          color="#ffffff"
          style={styles.loader}
        />
      </Animated.View>

      {/* Bottom decoration */}
      <View style={styles.bottomWave} />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  circle1: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    top: -100,
    right: -100,
  },
  circle2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    bottom: 100,
    left: -50,
  },
  circle3: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    top: height * 0.3,
    left: width * 0.1,
  },
  content: {
    alignItems: 'center',
    zIndex: 10,
  },
  iconContainer: {
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  houseIcon: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roof: {
    width: 0,
    height: 0,
    borderLeftWidth: 60,
    borderRightWidth: 60,
    borderBottomWidth: 50,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#ffffff',
    marginBottom: -5,
  },
  houseBody: {
    width: 90,
    height: 70,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  door: {
    width: 25,
    height: 35,
    backgroundColor: '#667eea',
    borderRadius: 4,
    position: 'absolute',
    bottom: 0,
    left: 15,
  },
  window: {
    width: 18,
    height: 18,
    backgroundColor: '#f093fb',
    borderRadius: 3,
    position: 'absolute',
    top: 12,
    right: 15,
  },
  window2: {
    width: 18,
    height: 18,
    backgroundColor: '#f093fb',
    borderRadius: 3,
    position: 'absolute',
    top: 12,
    left: 15,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
    letterSpacing: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  subtitle: {
    fontSize: 18,
    color: '#ffffff',
    opacity: 0.9,
    fontWeight: '300',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  loader: {
    marginTop: 40,
  },
  bottomWave: {
    position: 'absolute',
    bottom: 0,
    width: width * 1.5,
    height: 150,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderTopLeftRadius: width,
    borderTopRightRadius: width,
  },
});
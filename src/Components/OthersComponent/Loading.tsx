import React, { useEffect, useRef } from 'react';
import {
  View,
  Animated,
  StyleSheet,
  Text,
  Easing,
} from 'react-native';

interface LoadingProps {
  isVisible: boolean;
  text?: string;
  variant?: 'pulse' | 'orbit';
}

export const Loading: React.FC<LoadingProps> = ({ 
  isVisible, 
  text = 'Loading...', 
  variant = 'orbit' 
}) => {
  if (!isVisible) return null;

  switch (variant) {
    case 'pulse':
      return <PulseLoading text={text} />;
    case 'orbit':
      return <OrbitLoading text={text} />;
    default:
      return <OrbitLoading text={text} />;
  }
};

// Pulse Loading Animation
const PulseLoading: React.FC<{ text: string }> = ({ text }) => {
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const createPulseAnimation = () => {
      return Animated.parallel([
        Animated.loop(
          Animated.sequence([
            Animated.timing(pulseAnim, {
              toValue: 1,
              duration: 1000,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnim, {
              toValue: 0,
              duration: 1000,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ])
        ),
        Animated.loop(
          Animated.sequence([
            Animated.timing(scaleAnim, {
              toValue: 1.2,
              duration: 1000,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(scaleAnim, {
              toValue: 1,
              duration: 1000,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ])
        ),
      ]);
    };

    createPulseAnimation().start();
  }, [pulseAnim, scaleAnim]);

  const opacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 1],
  });

  return (
    <View style={styles.overlay}>
      <View style={styles.container}>
        <Animated.View
          style={[
            styles.pulseCircle,
            {
              opacity,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={styles.innerCircle}>
            <Text style={styles.loadingEmoji}>⚡</Text>
          </View>
        </Animated.View>
        <Text style={styles.loadingText}>{text}</Text>
      </View>
    </View>
  );
};

// Orbit Loading Animation
const OrbitLoading: React.FC<{ text: string }> = ({ text }) => {
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const planet1 = useRef(new Animated.Value(0)).current;
  const planet2 = useRef(new Animated.Value(0)).current;
  const planet3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const createOrbitAnimation = () => {
      return Animated.parallel([
        Animated.loop(
          Animated.timing(rotateAnim, {
            toValue: 1,
            duration: 3000,
            easing: Easing.linear,
            useNativeDriver: true,
          })
        ),
        Animated.loop(
          Animated.timing(planet1, {
            toValue: 1,
            duration: 2000,
            easing: Easing.linear,
            useNativeDriver: true,
          })
        ),
        Animated.loop(
          Animated.timing(planet2, {
            toValue: 1,
            duration: 2500,
            easing: Easing.linear,
            useNativeDriver: true,
          })
        ),
        Animated.loop(
          Animated.timing(planet3, {
            toValue: 1,
            duration: 1500,
            easing: Easing.linear,
            useNativeDriver: true,
          })
        ),
      ]);
    };

    createOrbitAnimation().start();
  }, [rotateAnim, planet1, planet2, planet3]);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const planet1Rotate = planet1.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const planet2Rotate = planet2.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '-360deg'],
  });

  const planet3Rotate = planet3.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.overlay}>
      <View style={styles.container}>
        <View style={styles.orbitContainer}>
          {/* Central Sun */}
          <Animated.View
            style={[
              styles.sun,
              {
                transform: [{ rotate }],
              },
            ]}
          >
            <Text style={styles.sunEmoji}>☀️</Text>
          </Animated.View>

          {/* Orbit 1 - với hành tinh */}
          <Animated.View
            style={[
              styles.orbitPath1,
              {
                transform: [{ rotate: planet1Rotate }],
              },
            ]}
          >
            <View style={[styles.planet, styles.planet1]}>
              <Text style={styles.planetEmoji}>🌍</Text>
            </View>
          </Animated.View>

          {/* Orbit 2 - với hành tinh */}
          <Animated.View
            style={[
              styles.orbitPath2,
              {
                transform: [{ rotate: planet2Rotate }],
              },
            ]}
          >
            <View style={[styles.planet, styles.planet2]}>
              <Text style={styles.planetEmoji}>🌙</Text>
            </View>
          </Animated.View>

          {/* Orbit 3 - với hành tinh */}
          <Animated.View
            style={[
              styles.orbitPath3,
              {
                transform: [{ rotate: planet3Rotate }],
              },
            ]}
          >
            <View style={[styles.planet, styles.planet3]}>
              <Text style={styles.planetEmoji}>⭐</Text>
            </View>
          </Animated.View>

          {/* Đường quỹ đạo hiển thị */}
          <View style={styles.orbit1} />
          <View style={styles.orbit2} />
          <View style={styles.orbit3} />
        </View>
        <Text style={styles.loadingText}>{text}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 30,
    textAlign: 'center',
  },
  
  // Pulse Loading Styles
  pulseCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(249, 115, 22, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#F97316',
  },
  innerCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F97316',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingEmoji: {
    fontSize: 30,
  },

  // Orbit Loading Styles
  orbitContainer: {
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sun: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 10,
  },
  sunEmoji: {
    fontSize: 25,
  },
  orbit1: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    position: 'absolute',
  },
  orbit2: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    position: 'absolute',
  },
  orbit3: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    position: 'absolute',
  },
  
  // Orbit paths để quay hành tinh đúng quỹ đạo
  orbitPath1: {
    width: 120,
    height: 120,
    position: 'absolute',
  },
  orbitPath2: {
    width: 160,
    height: 160,
    position: 'absolute',
  },
  orbitPath3: {
    width: 200,
    height: 200,
    position: 'absolute',
  },
  
  planet: {
    width: 20,
    height: 20,
    borderRadius: 10,
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  planet1: {
    backgroundColor: '#4CAF50',
    top: -8,
    left: 50, // Đặt ở giữa bán kính quỹ đạo 1 (120/2 - 10 = 50)
  },
  planet2: {
    backgroundColor: '#9E9E9E',
    top: -8,
    left: 70, // Đặt ở giữa bán kính quỹ đạo 2 (160/2 - 10 = 70)
  },
  planet3: {
    backgroundColor: '#FF9800',
    top: -10,
    left: 90, // Đặt ở giữa bán kính quỹ đạo 3 (200/2 - 10 = 90)
  },
  planetEmoji: {
    fontSize: 12,
  },
});

export default Loading;

import { useEffect, useState } from 'react'
import { Animated, Easing, View } from 'react-native'
import Svg, {
  Circle,
  ClipPath,
  Defs,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg'

// Crisp rising-sun & horizon SVG mark for Solace.
export function SolaceMark({ size = 48 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="solaceSun" x1="0.5" y1="0" x2="0.5" y2="1">
          <Stop offset="0%" stopColor="#FFD08A" />
          <Stop offset="52%" stopColor="#F4A261" />
          <Stop offset="100%" stopColor="#D9603B" />
        </LinearGradient>
        <LinearGradient id="solaceArc" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0%" stopColor="#D9603B" stopOpacity="0.45" />
          <Stop offset="50%" stopColor="#FFD08A" stopOpacity="1" />
          <Stop offset="100%" stopColor="#D9603B" stopOpacity="0.45" />
        </LinearGradient>
        <ClipPath id="solaceHorizon">
          <Rect x="0" y="0" width="100" height="58" />
        </ClipPath>
      </Defs>
      <Path
        d="M 16 57 A 34 34 0 0 1 84 57"
        fill="none"
        stroke="url(#solaceArc)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <Circle cx="50" cy="58" r="23" fill="url(#solaceSun)" clipPath="url(#solaceHorizon)" />
      <Rect x="13" y="62" width="74" height="3.6" rx="1.8" fill="#FFF5EB" />
      <Rect x="25" y="70" width="50" height="2.8" rx="1.4" fill="#F4A261" opacity="0.9" />
      <Rect x="37" y="77" width="26" height="2.4" rx="1.2" fill="#D9603B" opacity="0.95" />
    </Svg>
  )
}

// Calm "breathing" Solace emblem with a warm pulsing halo (used on splash & onboarding).
export function SolaceEmblem({ size = 120, color = '#E88D67' }: { size?: number; color?: string }) {
  const [breathe] = useState(() => new Animated.Value(0))
  const [pulse] = useState(() => new Animated.Value(0))

  useEffect(() => {
    const b = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, { toValue: 1, duration: 2200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(breathe, { toValue: 0, duration: 2200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    )
    const p = Animated.loop(
      Animated.timing(pulse, { toValue: 1, duration: 2800, easing: Easing.out(Easing.ease), useNativeDriver: true }),
    )
    b.start()
    p.start()
    return () => {
      b.stop()
      p.stop()
    }
  }, [breathe, pulse])

  const scale = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] })
  const ringScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.75, 1.55] })
  const ringOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.32, 0] })

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          opacity: ringOpacity,
          transform: [{ scale: ringScale }],
        }}
      />
      <Animated.View
        style={{
          width: size * 0.78,
          height: size * 0.78,
          borderRadius: size * 0.24,
          backgroundColor: '#131B2E',
          alignItems: 'center',
          justifyContent: 'center',
          transform: [{ scale }],
        }}
      >
        <SolaceMark size={size * 0.62} />
      </Animated.View>
    </View>
  )
}

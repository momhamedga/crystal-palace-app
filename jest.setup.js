/* global jest */

jest.doMock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.doMock('expo-blur', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    BlurView: ({ children, ...props }) => React.createElement(View, props, children),
  };
});

jest.doMock('expo-linear-gradient', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    LinearGradient: ({ children, ...props }) => React.createElement(View, props, children),
  };
});

jest.doMock('expo-font', () => ({
  useFonts: jest.fn(() => [true, null]),
  isLoaded: jest.fn(() => true),
}));

jest.doMock('@expo-google-fonts/cairo', () => ({
  useFonts: jest.fn(() => [true, null]),
  Cairo_400Regular: 'Cairo_400Regular',
  Cairo_600SemiBold: 'Cairo_600SemiBold',
  Cairo_700Bold: 'Cairo_700Bold',
}));

jest.doMock('expo-splash-screen', () => ({
  preventAutoHideAsync: jest.fn(() => Promise.resolve()),
  hideAsync: jest.fn(() => Promise.resolve()),
}));

jest.doMock('react-native-reanimated', () => {
  const React = require('react');
  const { View } = require('react-native');
  const AnimatedView = React.forwardRef(function AnimatedView(props, ref) {
    return React.createElement(View, { ...props, ref });
  });
  return {
    __esModule: true,
    default: {
      View: AnimatedView,
      call: () => {},
    },
    View: AnimatedView,
    useSharedValue: (initial) => {
      const box = {
        value: initial,
        set(next) {
          box.value = typeof next === 'function' ? next(box.value) : next;
        },
        get() {
          return box.value;
        },
      };
      return box;
    },
    useAnimatedStyle: (updater) => updater(),
    withTiming: jest.fn((toValue) => toValue),
    withSpring: jest.fn((toValue) => toValue),
    withDelay: jest.fn((_delay, anim) => anim),
    withSequence: jest.fn((...anims) => anims[anims.length - 1]),
    withRepeat: jest.fn((anim) => anim),
    interpolateColor: jest.fn((value, _inputRange, outputRange) =>
      value >= 0.5 ? outputRange[1] : outputRange[0],
    ),
    Easing: {
      out: (fn) => fn,
      inOut: (fn) => fn,
      cubic: (t) => t,
      ease: (t) => t,
    },
    useReducedMotion: jest.fn(() => false),
  };
});

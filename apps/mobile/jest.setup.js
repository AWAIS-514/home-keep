jest.mock('@gorhom/bottom-sheet', () => {
  const React = require('react');
  const { ScrollView, View } = require('react-native');
  const BottomSheetModal = React.forwardRef((props, ref) => {
    React.useImperativeHandle(ref, () => ({
      present: () => undefined,
      dismiss: () => undefined,
      close: () => undefined,
    }));
    return React.createElement(View, props, props.children);
  });
  return {
    __esModule: true,
    default: View,
    BottomSheetModal,
    BottomSheetModalProvider: ({ children }) => children,
    BottomSheetBackdrop: () => null,
    BottomSheetScrollView: ScrollView,
    BottomSheetView: View,
  };
});

jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default,
);

const mockMmkv = new Map();

jest.mock('react-native-mmkv', () => ({
  MMKV: class {
    getString(key) {
      return mockMmkv.get(key);
    }
    set(key, value) {
      mockMmkv.set(key, value);
    }
    delete(key) {
      mockMmkv.delete(key);
    }
  },
}));

jest.mock('react-native-keychain', () => ({
  getGenericPassword: jest.fn(async () => false),
  setGenericPassword: jest.fn(async () => true),
  resetGenericPassword: jest.fn(async () => true),
}));

jest.mock('react-native-share', () => ({
  __esModule: true,
  default: { open: jest.fn(async () => ({ success: true })) },
}));

jest.mock('react-native-image-picker', () => ({
  launchCamera: jest.fn(async () => ({ didCancel: true })),
  launchImageLibrary: jest.fn(async () => ({ didCancel: true })),
}));

jest.mock('react-native-vector-icons/Ionicons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return function Ionicons() {
    return React.createElement(Text, null, '');
  };
});

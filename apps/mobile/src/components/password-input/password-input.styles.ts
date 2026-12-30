import { StyleSheet } from 'react-native';

export function createPasswordInputStyles() {
  return StyleSheet.create({
    wrapper: {
      position: 'relative',
      justifyContent: 'center',
    },
    inputPadding: {
      paddingRight: 44,
    },
    toggleButton: {
      position: 'absolute',
      right: 10,
      padding: 4,
    },
  });
}

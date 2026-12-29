import { Platform, useColorScheme } from 'react-native';

export type Theme = {
  background: string;
  card: string;
  text: string;
  muted: string;
  border: string;
  pressed: string;
  brand: string;
  like: string;
  options: string;
  optionsIcon: string;
  captureLogo: string;
  dark: boolean;
};

const light: Theme = {
  background: '#F2F2F7',
  card: '#FFFFFF',
  text: '#111114',
  muted: '#6B6B73',
  border: '#E5E5EA',
  pressed: '#EBEBF0',
  brand: '#5B5BD6',
  like: '#E5484D',
  options: '#FFFFFF',
  optionsIcon: '#6B6B73',
  // Android captures can't show colour over white.
  captureLogo: Platform.OS === 'android' ? '#111114' : '#5B5BD6',
  dark: false,
};

const dark: Theme = {
  background: '#000000',
  card: '#16161A',
  text: '#F5F5F7',
  muted: '#8E8E93',
  border: '#2C2C2E',
  pressed: '#26262C',
  brand: '#7C7CF0',
  like: '#FF6369',
  // Android captures can't be brighter than the button, so it needs a light fill.
  options: Platform.OS === 'android' ? '#9A9AA2' : '#16161A',
  optionsIcon: Platform.OS === 'android' ? '#4A4A9C' : '#8E8E93',
  captureLogo: Platform.OS === 'android' ? '#4A4A9C' : '#7C7CF0',
  dark: true,
};

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

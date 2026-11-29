import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.getnelsy.app',
  appName: 'Nelsy',
  webDir: 'dist-app',
  backgroundColor: '#FFFFFF',
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      launchAutoHide: false,
      backgroundColor: '#F52B8C',
      showSpinner: false,
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
    // The web view shrinks when the keyboard opens, so the fixed "Save" bars stay above it.
    Keyboard: {
      resize: 'native',
      resizeOnFullScreen: true,
    },
  },
  ios: {
    contentInset: 'never',
  },
};

export default config;

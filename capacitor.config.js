/** @type {import('@capacitor/cli').CapacitorConfig} */
const config = {
  appId: 'com.onawakenya.app',
  appName: 'Ona Wakenya',
  webDir: 'dist',
  backgroundColor: '#1e293b',
  android: {
    allowMixedContent: false,
    backgroundColor: '#1e293b',
  },
  server: {
    androidScheme: 'https',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 800,
      launchAutoHide: true,
      backgroundColor: '#1e293b',          // dark slate — matches header
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
  },
};

export default config;
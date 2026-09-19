import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.riwaq.alsunnah',
  appName: 'رواق السنة',
  webDir: 'dist',
  bundledWebRuntime: false,
  plugins: {
    BackgroundMode: {
      disableWebViewOptimization: true,
    }
  },
  server: {
    androidScheme: 'https',
    cleartext: true,
  }
};

export default config;

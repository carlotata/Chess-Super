import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.chesssuper.app',
  appName: 'Chess Super',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;

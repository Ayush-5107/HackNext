import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.sonicmed.app',
  appName: 'SonicMed',
  webDir: 'out',
  server: {
    androidScheme: 'https'
  }
};

export default config;

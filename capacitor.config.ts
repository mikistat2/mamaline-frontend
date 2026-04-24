import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'et.gov.antenatalcare',
  appName: 'MamaLine | ማማላይን',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert']
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_icon_config_sample',
      iconColor: '#c026d3',
      sound: 'beep.wav'
    },
    Geolocation: {
      // No special config needed
    }
  },
  android: {
    allowMixedContent: true,
    captureInput: true,
    webContentsDebuggingEnabled: false
  }
};

export default config;

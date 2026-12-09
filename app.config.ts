// 야화 시연판 — Expo 설정(웹 시연 전용). 스토어 빌드·OTA·푸시 설정은 뺐다.
import type { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: '야화 시연판',
  slug: 'yahwa-demo',
  version: '0.0.0',
  orientation: 'portrait',
  scheme: 'yahwademo',
  userInterfaceStyle: 'light',
  newArchEnabled: true,
  icon: './assets/logo.png',
  web: {
    bundler: 'metro',
    output: 'single',
    favicon: './assets/logo.png',
  },
  plugins: ['expo-router', 'expo-web-browser'],
  // 시연 링크(GitHub Pages)는 https://yongcha-yongcha.github.io/yahwa-app-sandbox/ 아래에서 열린다 — 그 빌드에서만 하위 경로를 준다(scripts/publish-pages.sh)
  experiments: { typedRoutes: true, ...(process.env.DEMO_BASE_URL ? { baseUrl: process.env.DEMO_BASE_URL } : {}) },
};

export default config;

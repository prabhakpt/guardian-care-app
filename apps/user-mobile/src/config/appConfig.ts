import Constants from 'expo-constants';

/**
 * API configuration loaded from app.json `extra` block.
 *
 * HOW TO SET VALUES:
 *
 * For LOCAL development:
 *   In app.json > expo > extra:
 *     "apiUrl": "http://192.168.X.X:3001"   ← your LAN IP (run `ipconfig`)
 *
 * For PRODUCTION (via EAS):
 *   In eas.json > build > production > env:
 *     "API_URL": "https://api.goldenages.com"
 *   Then in app.json extra reference it with process.env.API_URL
 *
 * For EAS PREVIEW builds:
 *   In eas.json > build > preview > env:
 *     "API_URL": "https://staging-api.goldenages.com"
 */
const extra = Constants.expoConfig?.extra ?? {};

// Falls back through: app.json extra → env var → hardcoded localhost (emulator only)
export const API_BASE_URL: string =
    extra.apiUrl ||
    process.env.API_URL ||
    'http://10.0.2.2:3001'; // Android emulator loopback to host machine

export const APP_CONFIG = {
    apiUrl: API_BASE_URL,
    appName: 'Golden Ages',
    version: Constants.expoConfig?.version ?? '1.0.0',
};

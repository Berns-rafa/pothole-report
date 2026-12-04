import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  getReactNativePersistence,
  initializeAuth,
  type Auth,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { Platform } from 'react-native';

// Os valores vêm do arquivo .env. Não coloque credenciais privadas no código.
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? '',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? '',
};

export const firebaseConfigurado = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  firebaseConfig.appId
);

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

function inicializarAuth(): Auth {
  // Na web, getAuth usa a persistência padrão do navegador.
  if (Platform.OS === 'web') return getAuth(app);

  // No Android/iOS, AsyncStorage mantém a sessão entre aberturas do aplicativo.
  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    // Evita erro de segunda inicialização durante Fast Refresh do Expo.
    return getAuth(app);
  }
}

export const auth = inicializarAuth();
export const bancoDeDados = getFirestore(app);

export function obterArmazenamentoFirebase() {
  if (!firebaseConfig.storageBucket) {
    throw new Error('Firebase Storage não configurado. Preencha EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET no arquivo .env.');
  }
  return getStorage(app);
}

export function exigirFirebaseConfigurado() {
  if (!firebaseConfigurado) {
    throw new Error(
      'Firebase não configurado. Preencha as variáveis EXPO_PUBLIC_FIREBASE_* no arquivo .env.'
    );
  }
}

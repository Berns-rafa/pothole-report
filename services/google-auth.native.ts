import { auth } from '@/firebase-config';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { GoogleAuthProvider, signInWithCredential, type User } from 'firebase/auth';

const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '';
const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '';

// A biblioteca nativa precisa do OAuth Client ID Web para retornar o ID token.
GoogleSignin.configure({
  webClientId: webClientId || undefined,
  iosClientId: iosClientId || undefined,
});

/**
 * No Android/iOS, o Google Sign-In nativo retorna um ID token.
 * O Firebase valida esse token e gera o UID que será salvo nos reportes.
 */
export async function entrarComGoogle(): Promise<User | null> {
  if (!webClientId) {
    throw new Error('Configure EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID no arquivo .env antes de entrar pelo Android/iOS.');
  }

  await GoogleSignin.hasPlayServices();
  const resposta = await GoogleSignin.signIn();
  if (resposta.type !== 'success') return null;

  const idToken = resposta.data.idToken ?? (await GoogleSignin.getTokens()).idToken;
  if (!idToken) throw new Error('O Google não retornou um ID token. Confira o Client ID Web e o SHA-1 do Android.');

  const credencialGoogle = GoogleAuthProvider.credential(idToken);
  const credencialFirebase = await signInWithCredential(auth, credencialGoogle);
  return credencialFirebase.user;
}

export async function verificarRetornoGoogleWeb(): Promise<User | null> {
  return null;
}

export async function sairDoGoogle(): Promise<void> {
  await GoogleSignin.signOut();
}

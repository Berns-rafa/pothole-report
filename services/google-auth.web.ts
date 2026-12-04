import { auth, exigirFirebaseConfigurado } from '@/firebase-config';
import {
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  type User,
} from 'firebase/auth';

function criarProvedorGoogle(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return provider;
}

/**
 * No navegador, abre o popup do Google. Se o ambiente bloquear popups
 * (comum em webviews embutidas), tenta fallback automático via redirect.
 */
export async function entrarComGoogle(): Promise<User | null> {
  exigirFirebaseConfigurado();
  const provider = criarProvedorGoogle();

  try {
    const resultado = await signInWithPopup(auth, provider);
    return resultado.user;
  } catch (erro) {
    const codigo = (erro as { code?: string })?.code;
    if (codigo === 'auth/popup-blocked' || codigo === 'auth/operation-not-supported-in-this-environment') {
      await signInWithRedirect(auth, provider);
      return null;
    }
    throw erro;
  }
}

/** Verifica se o usuário acabou de retornar de um redirect OAuth na Web. */
export async function verificarRetornoGoogleWeb(): Promise<User | null> {
  const resultado = await getRedirectResult(auth);
  return resultado?.user ?? null;
}

export async function sairDoGoogle(): Promise<void> {
  // Na Web, signOut(auth) já encerra a sessão do Firebase.
}

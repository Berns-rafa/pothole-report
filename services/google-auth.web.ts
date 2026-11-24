import { auth } from '@/firebase-config';
import { GoogleAuthProvider, signInWithPopup, type User } from 'firebase/auth';

/** No navegador, o Firebase abre a janela OAuth e valida a conta Google. */
export async function entrarComGoogle(): Promise<User> {
  const resultado = await signInWithPopup(auth, new GoogleAuthProvider());
  return resultado.user;
}

export async function sairDoGoogle(): Promise<void> {
  // O Firebase Authentication é quem mantém a sessão no navegador.
}

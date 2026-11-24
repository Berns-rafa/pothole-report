import { auth } from '@/firebase-config';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { useEffect, useState } from 'react';

/** Mantém as telas sincronizadas com o usuário Google autenticado no Firebase. */
export function useAuth() {
  const [user, setUser] = useState<User | null>(auth.currentUser?.isAnonymous ? null : auth.currentUser);
  const [carregandoAuth, setCarregandoAuth] = useState(true);

  useEffect(() => {
    const cancelar = onAuthStateChanged(auth, (usuario) => {
      // A atividade pede login com Google; sessões anônimas antigas não contam como login válido.
      if (usuario?.isAnonymous) {
        setUser(null);
        void signOut(auth).catch((erro) => console.warn('Não foi possível encerrar a sessão anônima antiga:', erro));
      } else {
        setUser(usuario);
      }
      setCarregandoAuth(false);
    });
    return cancelar;
  }, []);

  return { user, carregandoAuth };
}

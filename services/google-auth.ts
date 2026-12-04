import type { User } from 'firebase/auth';

/** Implementação de segurança para plataformas que ainda não possuem login Google. */
export async function entrarComGoogle(): Promise<User | null> {
  throw new Error('O login Google não está disponível nesta plataforma.');
}

export async function verificarRetornoGoogleWeb(): Promise<User | null> {
  return null;
}

export async function sairDoGoogle(): Promise<void> {
  // Sem sessão nativa para limpar nesta plataforma.
}

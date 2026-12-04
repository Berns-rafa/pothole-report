import { auth, exigirFirebaseConfigurado } from '@/firebase-config';
import {
  confirmPasswordReset,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  updateProfile,
  verifyPasswordResetCode,
  type User,
} from 'firebase/auth';

/** Autentica um usuário cadastrado com e-mail e senha no Firebase. */
export async function entrarComEmailESenha(email: string, senha: string): Promise<User> {
  exigirFirebaseConfigurado();
  const resultado = await signInWithEmailAndPassword(auth, email.trim(), senha);
  return resultado.user;
}

/** Cria uma nova conta com e-mail e senha e salva o nome de exibição no perfil. */
export async function cadastrarComEmailESenha(nome: string, email: string, senha: string): Promise<User> {
  exigirFirebaseConfigurado();
  const resultado = await createUserWithEmailAndPassword(auth, email.trim(), senha);
  const nomeLimpo = nome.trim();
  if (nomeLimpo) {
    await updateProfile(resultado.user, { displayName: nomeLimpo });
  }
  return resultado.user;
}

/** Envia o e-mail de redefinição de senha do Firebase Authentication. */
export async function enviarEmailRecuperacaoSenha(email: string): Promise<void> {
  exigirFirebaseConfigurado();
  auth.languageCode = 'pt-BR';
  await sendPasswordResetEmail(auth, email.trim());
}

/** Valida o código de ação (`oobCode`) enviado no e-mail de redefinição e retorna o e-mail vinculado. */
export async function validarCodigoRedefinicaoSenha(codigo: string): Promise<string> {
  exigirFirebaseConfigurado();
  return verifyPasswordResetCode(auth, codigo.trim());
}

/** Conclui a troca de senha no Firebase usando o código de ação (`oobCode`) e a nova senha. */
export async function confirmarNovaSenhaComCodigo(codigo: string, novaSenha: string): Promise<void> {
  exigirFirebaseConfigurado();
  await confirmPasswordReset(auth, codigo.trim(), novaSenha);
}

/** Traduz os códigos de erro do Firebase Auth para mensagens claras em português. */
export function traduzirErroAuthFirebase(erro: unknown): string {
  const codigo = (erro as { code?: string })?.code ?? '';

  switch (codigo) {
    case 'auth/invalid-email':
      return 'E-mail inválido. Verifique o endereço digitado.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'E-mail ou senha incorretos.';
    case 'auth/email-already-in-use':
      return 'Este e-mail já possui cadastro. Tente entrar ou recuperar a senha.';
    case 'auth/weak-password':
      return 'A senha precisa ter pelo menos 6 caracteres.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas em sequência. Aguarde alguns minutos e tente novamente.';
    case 'auth/operation-not-allowed':
      return 'O cadastro com email e senha esta desativado no Firebase. Ative o provedor Email/senha em Authentication > Sign-in method.';
    case 'auth/configuration-not-found':
      return 'O Firebase Authentication nao encontrou a configuracao deste projeto. Confira o app Web no Firebase.';
    case 'auth/invalid-api-key':
      return 'A chave do Firebase usada pelo site e invalida. Confira EXPO_PUBLIC_FIREBASE_API_KEY.';
    case 'auth/unauthorized-domain':
      return 'Este dominio nao esta autorizado no Firebase Authentication. Adicione falaa-buraco.vercel.app em Authentication > Settings > Authorized domains.';
    case 'auth/popup-blocked':
      return 'O navegador bloqueou a janela do Google. Permita pop-ups para este site e tente novamente.';
    case 'auth/popup-closed-by-user':
      return 'A janela de login do Google foi fechada antes de concluir.';
    case 'auth/cancelled-popup-request':
      return 'Já existe uma tentativa de login Google aberta. Conclua ou feche a janela anterior.';
    case 'auth/expired-action-code':
    case 'auth/invalid-action-code':
      return 'Código inválido ou expirado. Solicite um novo e-mail de recuperação.';
    case 'auth/network-request-failed':
      return 'Falha de conexão. Verifique sua internet e tente novamente.';
    default: {
      return 'Não foi possível concluir a solicitação. Tente novamente.';
    }
  }
}

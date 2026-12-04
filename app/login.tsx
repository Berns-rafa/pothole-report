import AppHeader from '@/components/AppHeader';
import { auth, firebaseConfigurado } from '@/firebase-config';
import { entrarComEmailESenha, traduzirErroAuthFirebase } from '@/services/auth';
import { entrarComGoogle, verificarRetornoGoogleWeb } from '@/services/google-auth';
import { Ionicons } from '@expo/vector-icons';
import { signOut, type User } from 'firebase/auth';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const LOGO_FALA_BURACO = require('@/assets/images/logo.png');

export default function Login() {
  const params = useLocalSearchParams<{ origem?: string; email?: string; mensagem?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [entrandoEmail, setEntrandoEmail] = useState(false);
  const [entrandoGoogle, setEntrandoGoogle] = useState(false);
  const [entrandoConvidado, setEntrandoConvidado] = useState(false);
  const [erroMensagem, setErroMensagem] = useState<string | null>(null);
  const [avisoSucesso, setAvisoSucesso] = useState<string | null>(params.mensagem ?? null);

  const ocupado = entrandoEmail || entrandoGoogle || entrandoConvidado;

  const concluirEntrada = useCallback((usuario: User, metodo: string) => {
    router.replace({
      pathname: '/mapa',
      params: {
        logado: 'true',
        nome: usuario.displayName ?? usuario.email?.split('@')[0] ?? 'Usuário',
        email: usuario.email ?? '',
        uid: usuario.uid,
        origem: params.origem ?? metodo,
      },
    });
  }, [params.origem]);

  useEffect(() => {
    if (params.email) setEmail(params.email);
    if (params.mensagem) setAvisoSucesso(params.mensagem);
  }, [params.email, params.mensagem]);

  useEffect(() => {
    let ativo = true;
    verificarRetornoGoogleWeb()
      .then((usuario) => {
        if (ativo && usuario) concluirEntrada(usuario, 'login-google-redirect');
      })
      .catch((erro) => {
        if (ativo) setErroMensagem(traduzirErroAuthFirebase(erro));
      });
    return () => {
      ativo = false;
    };
  }, [concluirEntrada]);

  async function entrarManual() {
    setErroMensagem(null);
    setAvisoSucesso(null);

    if (!firebaseConfigurado) {
      setErroMensagem('Não foi possível entrar agora. Tente novamente mais tarde.');
      return;
    }

    const emailLimpo = email.trim();
    if (!emailLimpo || !emailLimpo.includes('@')) {
      setErroMensagem('Informe um e-mail válido para entrar.');
      return;
    }
    if (!senha) {
      setErroMensagem('Informe sua senha para entrar.');
      return;
    }

    setEntrandoEmail(true);
    try {
      const usuario = await entrarComEmailESenha(emailLimpo, senha);
      concluirEntrada(usuario, 'login-email');
    } catch (erro) {
      console.warn('Falha no login por e-mail/senha:', erro);
      setErroMensagem(traduzirErroAuthFirebase(erro));
    } finally {
      setEntrandoEmail(false);
    }
  }

  async function entrarGoogle() {
    setErroMensagem(null);
    setAvisoSucesso(null);

    if (!firebaseConfigurado) {
      setErroMensagem('Não foi possível entrar agora. Tente novamente mais tarde.');
      return;
    }

    setEntrandoGoogle(true);
    try {
      const usuario = await entrarComGoogle();
      if (!usuario) return;
      concluirEntrada(usuario, 'login-google');
    } catch (erro) {
      console.warn('Falha no login Google/Firebase:', erro);
      setErroMensagem(traduzirErroAuthFirebase(erro));
    } finally {
      setEntrandoGoogle(false);
    }
  }

  async function entrarComoConvidado() {
    setErroMensagem(null);
    setAvisoSucesso(null);
    setEntrandoConvidado(true);
    try {
      if (auth.currentUser) await signOut(auth);
      router.replace({
        pathname: '/mapa',
        params: {
          logado: 'false',
          nome: 'Visitante',
          origem: 'login-convidado',
          acessoConvidado: 'true',
        },
      });
    } catch (erro) {
      setErroMensagem(traduzirErroAuthFirebase(erro));
    } finally {
      setEntrandoConvidado(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <AppHeader title="Entrar" back />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Image source={LOGO_FALA_BURACO} style={styles.logo} resizeMode="contain" accessibilityLabel="Logo Fala Buraco" />
          <Text style={styles.heading}>Acesse o Falaa Buraco</Text>
          <Text style={styles.subtitle}>Entre com e-mail e senha ou use sua conta Google para registrar ocorrências.</Text>

          {avisoSucesso ? (
            <View style={styles.successBox}>
              <Ionicons name="checkmark-circle" size={18} color="#0c6b38" />
              <Text style={styles.successText}>{avisoSucesso}</Text>
            </View>
          ) : null}

          {erroMensagem ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color="#b42318" />
              <Text style={styles.errorText}>{erroMensagem}</Text>
            </View>
          ) : null}

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Entrar com e-mail e senha</Text>

            <Text style={styles.label}>E-mail</Text>
            <View style={styles.inputRow}>
              <Ionicons name="mail-outline" size={18} color="#8a93a1" />
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={(texto) => {
                  setEmail(texto);
                  if (erroMensagem) setErroMensagem(null);
                }}
                placeholder="seuemail@exemplo.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!ocupado}
              />
            </View>

            <Text style={styles.label}>Senha</Text>
            <View style={styles.inputRow}>
              <Ionicons name="lock-closed-outline" size={18} color="#8a93a1" />
              <TextInput
                style={styles.input}
                value={senha}
                onChangeText={(texto) => {
                  setSenha(texto);
                  if (erroMensagem) setErroMensagem(null);
                }}
                placeholder="Sua senha"
                secureTextEntry={!mostrarSenha}
                autoCapitalize="none"
                editable={!ocupado}
                onSubmitEditing={entrarManual}
              />
              <TouchableOpacity onPress={() => setMostrarSenha((atual) => !atual)} accessibilityLabel="Mostrar ou ocultar senha">
                <Ionicons name={mostrarSenha ? 'eye-off-outline' : 'eye-outline'} size={20} color="#5b6472" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.forgotLink}
              onPress={() => router.push({ pathname: '/esqueci-senha', params: { email: email.trim() } })}
              disabled={ocupado}
            >
              <Text style={styles.forgotText}>Esqueci minha senha</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.primaryButton, ocupado && styles.disabled]} onPress={entrarManual} disabled={ocupado}>
              {entrandoEmail ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.primaryButtonText}>Entrar</Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>ou</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity style={[styles.googleButton, ocupado && styles.disabled]} onPress={entrarGoogle} disabled={ocupado}>
            {entrandoGoogle ? (
              <ActivityIndicator color="#161a20" />
            ) : (
              <View style={styles.buttonContent}>
                <Ionicons name="logo-google" size={18} color="#4285F4" />
                <Text style={styles.googleButtonText}>Entrar com Google</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.guestButton}
            onPress={entrarComoConvidado}
            disabled={ocupado}
          >
            {entrandoConvidado ? <ActivityIndicator color="#5b6472" /> : (
              <View style={styles.buttonContent}>
                <Ionicons name="map-outline" size={18} color="#5b6472" />
                <Text style={styles.guestButtonText}>Entrar sem login</Text>
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.registerCard}>
            <Text style={styles.registerPrompt}>Ainda não tem cadastro no Falaa Buraco?</Text>
            <TouchableOpacity
              style={styles.registerButton}
              onPress={() => router.push({ pathname: '/cadastro', params: { origem: params.origem ?? 'login' } })}
              disabled={ocupado}
            >
              <Ionicons name="person-add-outline" size={18} color="#108245" />
              <Text style={styles.registerButtonText}>Cadastrar manualmente</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f8fa' },
  flex: { flex: 1 },
  body: { padding: 20, gap: 14, paddingBottom: 32 },
  logo: { width: 200, height: 112, alignSelf: 'center', marginTop: 4 },
  heading: { color: '#161a20', fontSize: 22, fontWeight: '800', textAlign: 'center' },
  subtitle: { color: '#5b6472', fontSize: 13, lineHeight: 19, textAlign: 'center' },
  successBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#e2f5ea',
    borderColor: '#a9ddbc',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  successText: { flex: 1, color: '#0c6b38', fontSize: 12, fontWeight: '600', lineHeight: 17 },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fef3f2',
    borderColor: '#fecdca',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  errorText: { flex: 1, color: '#b42318', fontSize: 12, fontWeight: '600', lineHeight: 17 },
  card: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d7dce2',
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: '#161a20', marginBottom: 2 },
  label: { fontSize: 11, fontWeight: '700', color: '#5b6472', textTransform: 'uppercase' },
  inputRow: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#d7dce2',
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  input: { flex: 1, color: '#161a20', fontSize: 14, paddingVertical: 10 },
  forgotLink: { alignSelf: 'flex-end', paddingVertical: 2 },
  forgotText: { color: '#108245', fontSize: 12, fontWeight: '700' },
  primaryButton: {
    backgroundColor: '#108245',
    borderRadius: 12,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  primaryButtonText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 2 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#d7dce2' },
  dividerText: { color: '#8a93a1', fontSize: 12, fontWeight: '700' },
  googleButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d7dce2',
    borderRadius: 14,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  googleButtonText: { color: '#161a20', fontWeight: '800', fontSize: 14 },
  guestButton: {
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d7dce2',
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  guestButtonText: { color: '#5b6472', fontWeight: '700', fontSize: 13 },
  registerCard: {
    backgroundColor: '#eef7f1',
    borderWidth: 1,
    borderColor: '#a9ddbc',
    borderRadius: 16,
    padding: 14,
    gap: 10,
    alignItems: 'center',
  },
  registerPrompt: { fontSize: 12, color: '#344054', fontWeight: '600', textAlign: 'center' },
  registerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#108245',
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 16,
    width: '100%',
  },
  registerButtonText: { color: '#108245', fontWeight: '800', fontSize: 13 },
  disabled: { opacity: 0.6 },
});

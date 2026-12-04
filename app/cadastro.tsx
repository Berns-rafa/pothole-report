import AppHeader from '@/components/AppHeader';
import { firebaseConfigurado } from '@/firebase-config';
import { cadastrarComEmailESenha, traduzirErroAuthFirebase } from '@/services/auth';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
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

export default function Cadastro() {
  const params = useLocalSearchParams<{ origem?: string }>();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erroMensagem, setErroMensagem] = useState<string | null>(null);

  async function cadastrar() {
    setErroMensagem(null);

    if (!firebaseConfigurado) {
      setErroMensagem('Não foi possível criar sua conta agora. Tente novamente mais tarde.');
      return;
    }

    const emailLimpo = email.trim();
    if (!emailLimpo || !emailLimpo.includes('@')) {
      setErroMensagem('Informe um endereço de e-mail válido.');
      return;
    }
    if (senha.length < 6) {
      setErroMensagem('A senha precisa ter pelo menos 6 caracteres.');
      return;
    }
    if (senha !== confirmarSenha) {
      setErroMensagem('As senhas digitadas não coincidem.');
      return;
    }

    setEnviando(true);
    try {
      const usuario = await cadastrarComEmailESenha(nome, emailLimpo, senha);
      router.replace({
        pathname: '/mapa',
        params: {
          logado: 'true',
          nome: usuario.displayName || nome.trim() || emailLimpo.split('@')[0],
          email: usuario.email ?? emailLimpo,
          uid: usuario.uid,
          origem: params.origem ?? 'cadastro-manual',
        },
      });
    } catch (erro) {
      console.warn('Falha ao cadastrar usuário:', erro);
      setErroMensagem(traduzirErroAuthFirebase(erro));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <AppHeader title="Criar conta" back />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Text style={styles.heading}>Cadastro manual</Text>
          <Text style={styles.subtitle}>Crie sua conta com e-mail e senha para registrar e acompanhar buracos na cidade.</Text>

          {erroMensagem ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color="#b42318" />
              <Text style={styles.errorText}>{erroMensagem}</Text>
            </View>
          ) : null}

          <View style={styles.card}>
            <Text style={styles.label}>Nome (opcional)</Text>
            <View style={styles.inputRow}>
              <Ionicons name="person-outline" size={18} color="#8a93a1" />
              <TextInput
                style={styles.input}
                value={nome}
                onChangeText={setNome}
                placeholder="Seu nome"
                editable={!enviando}
              />
            </View>

            <Text style={styles.label}>E-mail *</Text>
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
                editable={!enviando}
              />
            </View>

            <Text style={styles.label}>Senha * (mín. 6 caracteres)</Text>
            <View style={styles.inputRow}>
              <Ionicons name="lock-closed-outline" size={18} color="#8a93a1" />
              <TextInput
                style={styles.input}
                value={senha}
                onChangeText={(texto) => {
                  setSenha(texto);
                  if (erroMensagem) setErroMensagem(null);
                }}
                placeholder="Crie uma senha"
                secureTextEntry={!mostrarSenha}
                autoCapitalize="none"
                editable={!enviando}
              />
              <TouchableOpacity onPress={() => setMostrarSenha((atual) => !atual)} accessibilityLabel="Mostrar ou ocultar senha">
                <Ionicons name={mostrarSenha ? 'eye-off-outline' : 'eye-outline'} size={20} color="#5b6472" />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Confirmar senha *</Text>
            <View style={styles.inputRow}>
              <Ionicons name="shield-checkmark-outline" size={18} color="#8a93a1" />
              <TextInput
                style={styles.input}
                value={confirmarSenha}
                onChangeText={(texto) => {
                  setConfirmarSenha(texto);
                  if (erroMensagem) setErroMensagem(null);
                }}
                placeholder="Repita a senha"
                secureTextEntry={!mostrarSenha}
                autoCapitalize="none"
                editable={!enviando}
                onSubmitEditing={cadastrar}
              />
            </View>

            <TouchableOpacity style={[styles.primaryButton, enviando && styles.disabled]} onPress={cadastrar} disabled={enviando}>
              {enviando ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Criar conta e entrar</Text>}
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.loginLink} onPress={() => router.replace('/login')} disabled={enviando}>
            <Text style={styles.loginLinkText}>Já tem uma conta? Voltar para o login</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f8fa' },
  flex: { flex: 1 },
  body: { padding: 20, gap: 14, paddingBottom: 32 },
  heading: { color: '#161a20', fontSize: 22, fontWeight: '800', textAlign: 'center' },
  subtitle: { color: '#5b6472', fontSize: 13, lineHeight: 19, textAlign: 'center' },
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
  primaryButton: {
    backgroundColor: '#108245',
    borderRadius: 12,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  primaryButtonText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  disabled: { opacity: 0.6 },
  loginLink: { alignItems: 'center', paddingVertical: 8 },
  loginLinkText: { color: '#108245', fontWeight: '700', fontSize: 13 },
});

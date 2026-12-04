import AppHeader from '@/components/AppHeader';
import { firebaseConfigurado } from '@/firebase-config';
import { enviarEmailRecuperacaoSenha, traduzirErroAuthFirebase } from '@/services/auth';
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

export default function EsqueciSenha() {
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [enviando, setEnviando] = useState(false);
  const [erroMensagem, setErroMensagem] = useState<string | null>(null);

  async function solicitarRecuperacao() {
    setErroMensagem(null);

    if (!firebaseConfigurado) {
      setErroMensagem('Não foi possível enviar as instruções agora. Tente novamente mais tarde.');
      return;
    }

    const emailLimpo = email.trim();
    if (!emailLimpo || !emailLimpo.includes('@')) {
      setErroMensagem('Digite o e-mail cadastrado na sua conta.');
      return;
    }

    setEnviando(true);
    try {
      await enviarEmailRecuperacaoSenha(emailLimpo);
      router.push({
        pathname: '/redefinir-senha',
        params: { email: emailLimpo },
      });
    } catch (erro) {
      console.warn('Falha ao enviar recuperação de senha:', erro);
      setErroMensagem(traduzirErroAuthFirebase(erro));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <AppHeader title="Recuperar senha" back />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <View style={styles.iconCircle}>
            <Ionicons name="key-outline" size={30} color="#108245" />
          </View>
          <Text style={styles.heading}>Esqueceu sua senha?</Text>
          <Text style={styles.subtitle}>
            Informe o e-mail cadastrado para receber o link de redefinição de senha.
          </Text>

          {erroMensagem ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color="#b42318" />
              <Text style={styles.errorText}>{erroMensagem}</Text>
            </View>
          ) : null}

          <View style={styles.card}>
            <Text style={styles.label}>E-mail cadastrado</Text>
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
                onSubmitEditing={solicitarRecuperacao}
              />
            </View>

            <TouchableOpacity style={[styles.primaryButton, enviando && styles.disabled]} onPress={solicitarRecuperacao} disabled={enviando}>
              {enviando ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Enviar para meu e-mail</Text>}
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.secondaryLink}
            onPress={() => router.push({ pathname: '/redefinir-senha', params: { email: email.trim() } })}
            disabled={enviando}
          >
            <Text style={styles.secondaryLinkText}>Já recebi o código no e-mail</Text>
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
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#e2f5ea',
    borderWidth: 1,
    borderColor: '#a9ddbc',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: 8,
  },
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
    marginTop: 4,
  },
  primaryButtonText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  disabled: { opacity: 0.6 },
  secondaryLink: { alignItems: 'center', paddingVertical: 8 },
  secondaryLinkText: { color: '#108245', fontWeight: '700', fontSize: 13 },
});

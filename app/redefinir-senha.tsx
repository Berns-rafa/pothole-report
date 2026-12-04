import AppHeader from '@/components/AppHeader';
import {
  confirmarNovaSenhaComCodigo,
  enviarEmailRecuperacaoSenha,
  traduzirErroAuthFirebase,
  validarCodigoRedefinicaoSenha,
} from '@/services/auth';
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

/** Extrai o oobCode caso o usuário cole o link inteiro recebido no e-mail do Firebase. */
function extrairCodigoRecuperacao(entrada: string): string {
  const texto = entrada.trim();
  const match = texto.match(/[?&]oobCode=([^&]+)/);
  if (match?.[1]) {
    try {
      return decodeURIComponent(match[1]);
    } catch {
      return match[1];
    }
  }
  return texto;
}

export default function RedefinirSenha() {
  const params = useLocalSearchParams<{ email?: string }>();
  const [codigo, setCodigo] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [reenviando, setReenviando] = useState(false);
  const [erroMensagem, setErroMensagem] = useState<string | null>(null);
  const [avisoMensagem, setAvisoMensagem] = useState<string | null>(
    params.email
      ? `Enviamos um link de redefinição para ${params.email}.`
      : 'Verifique sua caixa de entrada e a pasta de spam para encontrar o link.'
  );

  async function redefinir() {
    setErroMensagem(null);

    const codigoLimpo = extrairCodigoRecuperacao(codigo);
    if (!codigoLimpo) {
      setErroMensagem('Cole o link ou o código recebido por e-mail.');
      return;
    }
    if (novaSenha.length < 6) {
      setErroMensagem('A nova senha precisa ter pelo menos 6 caracteres.');
      return;
    }
    if (novaSenha !== confirmarSenha) {
      setErroMensagem('As senhas digitadas não coincidem.');
      return;
    }

    setSalvando(true);
    try {
      const emailDaConta = await validarCodigoRedefinicaoSenha(codigoLimpo);
      await confirmarNovaSenhaComCodigo(codigoLimpo, novaSenha);
      router.replace({
        pathname: '/login',
        params: {
          email: emailDaConta || params.email || '',
          mensagem: 'Senha redefinida com sucesso! Faça login com sua nova senha.',
        },
      });
    } catch (erro) {
      console.warn('Falha ao redefinir senha com código:', erro);
      setErroMensagem(traduzirErroAuthFirebase(erro));
    } finally {
      setSalvando(false);
    }
  }

  async function reenviar() {
    if (!params.email) {
      router.replace('/esqueci-senha');
      return;
    }
    setErroMensagem(null);
    setReenviando(true);
    try {
      await enviarEmailRecuperacaoSenha(params.email);
      setAvisoMensagem(`E-mail reenviado para ${params.email}.`);
    } catch (erro) {
      setErroMensagem(traduzirErroAuthFirebase(erro));
    } finally {
      setReenviando(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <AppHeader title="Código de recuperação" back />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          {avisoMensagem ? (
            <View style={styles.infoBox}>
              <Ionicons name="mail-open-outline" size={20} color="#0c6b38" />
              <Text style={styles.infoText}>{avisoMensagem}</Text>
            </View>
          ) : null}

          <View style={styles.noteBox}>
            <Text style={styles.noteTitle}>Redefinir senha</Text>
            <Text style={styles.noteText}>
              Abra o link enviado por e-mail para criar uma nova senha. Se preferir, cole o link ou o código recebido no campo abaixo.
            </Text>
          </View>

          {erroMensagem ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color="#b42318" />
              <Text style={styles.errorText}>{erroMensagem}</Text>
            </View>
          ) : null}

          <View style={styles.card}>
            <Text style={styles.label}>Link ou código recebido por e-mail</Text>
            <View style={styles.inputRow}>
              <Ionicons name="key-outline" size={18} color="#8a93a1" />
              <TextInput
                style={styles.input}
                value={codigo}
                onChangeText={(texto) => {
                  setCodigo(texto);
                  if (erroMensagem) setErroMensagem(null);
                }}
                placeholder="Cole o código ou o link recebido"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!salvando}
              />
            </View>

            <Text style={styles.label}>Nova senha (mín. 6 caracteres)</Text>
            <View style={styles.inputRow}>
              <Ionicons name="lock-closed-outline" size={18} color="#8a93a1" />
              <TextInput
                style={styles.input}
                value={novaSenha}
                onChangeText={(texto) => {
                  setNovaSenha(texto);
                  if (erroMensagem) setErroMensagem(null);
                }}
                placeholder="Digite a nova senha"
                secureTextEntry={!mostrarSenha}
                autoCapitalize="none"
                editable={!salvando}
              />
              <TouchableOpacity onPress={() => setMostrarSenha((atual) => !atual)} accessibilityLabel="Mostrar ou ocultar senha">
                <Ionicons name={mostrarSenha ? 'eye-off-outline' : 'eye-outline'} size={20} color="#5b6472" />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Confirmar nova senha</Text>
            <View style={styles.inputRow}>
              <Ionicons name="shield-checkmark-outline" size={18} color="#8a93a1" />
              <TextInput
                style={styles.input}
                value={confirmarSenha}
                onChangeText={(texto) => {
                  setConfirmarSenha(texto);
                  if (erroMensagem) setErroMensagem(null);
                }}
                placeholder="Repita a nova senha"
                secureTextEntry={!mostrarSenha}
                autoCapitalize="none"
                editable={!salvando}
                onSubmitEditing={redefinir}
              />
            </View>

            <TouchableOpacity style={[styles.primaryButton, salvando && styles.disabled]} onPress={redefinir} disabled={salvando}>
              {salvando ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Validar código e salvar senha</Text>}
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.outlineButton}
            onPress={() => router.replace({ pathname: '/login', params: { email: params.email ?? '' } })}
            disabled={salvando}
          >
            <Text style={styles.outlineButtonText}>Já redefini pelo link do e-mail → Voltar ao login</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.resendLink} onPress={reenviar} disabled={reenviando || salvando}>
            <Text style={styles.resendText}>{reenviando ? 'Reenviando...' : 'Não recebeu? Reenviar e-mail'}</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f8fa' },
  flex: { flex: 1 },
  body: { padding: 20, gap: 12, paddingBottom: 32 },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#e2f5ea',
    borderColor: '#a9ddbc',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  infoText: { flex: 1, color: '#0c6b38', fontSize: 12, fontWeight: '700', lineHeight: 17 },
  noteBox: {
    backgroundColor: '#fff',
    borderColor: '#d7dce2',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  noteTitle: { fontSize: 12, fontWeight: '800', color: '#161a20' },
  noteText: { fontSize: 11, color: '#5b6472', lineHeight: 16 },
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
  outlineButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#108245',
    borderRadius: 12,
    padding: 13,
    alignItems: 'center',
  },
  outlineButtonText: { color: '#108245', fontWeight: '800', fontSize: 12, textAlign: 'center' },
  resendLink: { alignItems: 'center', paddingVertical: 6 },
  resendText: { color: '#5b6472', fontWeight: '700', fontSize: 12 },
  disabled: { opacity: 0.6 },
});

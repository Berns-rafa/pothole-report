import AppHeader from '@/components/AppHeader';
import { firebaseConfigurado } from '@/firebase-config';
import { entrarComGoogle } from '@/services/google-auth';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Login() {
  const params = useLocalSearchParams<{ origem?: string }>();
  const [entrando, setEntrando] = useState(false);

  async function confirmar() {
    if (!firebaseConfigurado) {
      Alert.alert('Firebase não configurado', 'Confira as variáveis EXPO_PUBLIC_FIREBASE_* do arquivo .env.');
      return;
    }

    setEntrando(true);
    try {
      const usuario = await entrarComGoogle();
      // Se a pessoa fechar a janela nativa do Google, não navegamos nem simulamos login.
      if (!usuario) return;

      router.replace({
        pathname: '/mapa',
        params: {
          logado: 'true',
          nome: usuario.displayName ?? 'Usuário Google',
          email: usuario.email ?? '',
          uid: usuario.uid,
          origem: params.origem ?? 'login-google',
          mensagem: 'Login Google autenticado pelo Firebase',
        },
      });
    } catch (erro) {
      console.warn('Falha no login Google/Firebase:', erro);
      const codigo = (erro as { code?: string })?.code;
      const mensagem = erro instanceof Error && erro.message.includes('EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID')
        ? erro.message
        : codigo === 'auth/unauthorized-domain'
          ? 'Adicione o domínio atual em Firebase Authentication → Configurações → Domínios autorizados.'
          : codigo === 'auth/popup-blocked'
            ? 'O navegador bloqueou a janela do Google. Permita pop-ups para este endereço e tente novamente.'
            : 'Não foi possível concluir o login Google. Confira se o provedor Google está habilitado e se os arquivos OAuth estão configurados.';
      Alert.alert('Falha no login', mensagem);
    } finally {
      setEntrando(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <AppHeader title="Entrar" back />
      <View style={styles.body}>
        <View style={styles.icon}><Ionicons name="logo-google" size={34} color="#4285F4" /></View>
        <Text style={styles.heading}>Acesse o Falaa Buraco</Text>
        <Text style={styles.info}>
          Entre com sua conta Google. O Firebase Authentication identifica o usuário e fornece o UID usado para registrar os reportes.
        </Text>
        <TouchableOpacity style={[styles.button, entrando && styles.disabled]} onPress={confirmar} disabled={entrando}>
          {entrando ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Entrar com Google</Text>}
        </TouchableOpacity>
        {Platform.OS !== 'web' ? (
          <Text style={styles.note}>
            O login nativo precisa do Client ID OAuth Web e dos arquivos de configuração Google para Android/iOS. Também exige um development build; não funciona pelo Expo Go.
          </Text>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f8fa' },
  body: { flex: 1, padding: 22, justifyContent: 'center', gap: 14 },
  icon: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', alignSelf: 'center', borderWidth: 1, borderColor: '#e1e5ea' },
  heading: { color: '#161a20', fontSize: 22, fontWeight: '800', textAlign: 'center' },
  info: { color: '#5b6472', fontSize: 13, lineHeight: 20, textAlign: 'center', marginBottom: 12 },
  button: { backgroundColor: '#108245', padding: 15, borderRadius: 14, alignItems: 'center', minHeight: 50, justifyContent: 'center' },
  buttonText: { color: '#fff', fontWeight: '800' },
  disabled: { opacity: 0.6 },
  note: { color: '#8a93a1', fontSize: 11, lineHeight: 16, textAlign: 'center' },
});

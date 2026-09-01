import AppHeader from '@/components/AppHeader';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Login() {
  const params = useLocalSearchParams<{ logado?: string; nome?: string }>();
  const [nome, setNome] = useState(params.nome && params.nome !== 'Visitante' ? params.nome : 'Rafael');

  function confirmar() {
    const nomeFinal = nome.trim() || 'Usuário';
    const email = `${nomeFinal.toLowerCase().replace(/\s+/g, '.')}@gmail.com`;

    router.replace({
      pathname: '/mapa',
      params: {
        logado: 'true',
        nome: nomeFinal,
        email,
        origem: 'formulario-login',
        mensagem: `Bem-vindo, ${nomeFinal}!`,
      },
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      <AppHeader title="Login" back />
      <View style={styles.body}>
        <Text style={styles.label}>Nome do usuário</Text>
        <TextInput value={nome} onChangeText={setNome} style={styles.input} placeholder="Digite seu nome" />
        <Text style={styles.info}>
          Nesta atividade o login é simulado. Ao entrar, a tela envia logado=true, nome e email como parâmetros para a próxima rota.
        </Text>
        <TouchableOpacity style={styles.button} onPress={confirmar}><Text style={styles.buttonText}>Entrar</Text></TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f8fa' }, body: { padding: 20 }, label: { fontWeight: '700', color: '#161a20', marginBottom: 8 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#d7dce2', borderRadius: 14, padding: 14 },
  info: { color: '#5b6472', fontSize: 12, lineHeight: 18, marginTop: 14 },
  button: { marginTop: 20, backgroundColor: '#108245', padding: 15, borderRadius: 14, alignItems: 'center' }, buttonText: { color: '#fff', fontWeight: '800' },
});

import GoogleLogo from '@/components/google_logo';
import UserStatus from '@/components/UserStatus';
import { Link } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const cores = {
  verde: '#108245',
  verdeEscuro: '#0c6b38',
  cinzaClaro: '#8a93a1',
  cinzaEscuro: '#5b6472',
  preto: '#161a20',
  bg: '#f6f8fa',
  branco: '#ffffff',
};

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <UserStatus />
      <View style={styles.content}>
        <View style={styles.logo}><Text style={styles.logoText}>FB</Text></View>
        <Text style={styles.titulo}>Falaa Buraco!!</Text>
        <Text style={styles.subtitulo}>Reporte, acompanhe e confirme a correção de buracos na sua cidade.</Text>

        {/* Exemplo pedido pelo professor: Link + params entre telas */}
        <Link
          href={{
            pathname: '/mapa',
            params: {
              logado: 'true',
              nome: 'Rafael',
              email: 'rafael@faculdade.com',
              origem: 'index',
              mensagem: 'Login realizado com sucesso',
            },
          }}
          asChild
        >
          <TouchableOpacity activeOpacity={0.8} style={styles.botao}>
            <View style={styles.googleIconCircle}><GoogleLogo size={20} /></View>
            <Text style={styles.textoBotao}>Entrar com Google</Text>
          </TouchableOpacity>
        </Link>

        <Text style={styles.rodape}>Ao continuar, você concorda com os Termos e a Política de Privacidade (LGPD).</Text>

        <Link
          href={{
            pathname: '/mapa',
            params: {
              logado: 'false',
              nome: 'Visitante',
              origem: 'index',
              mensagem: 'Acesso ao mapa sem login',
            },
          }}
          asChild
        >
          <TouchableOpacity><Text style={styles.mapaSemLogin}>Ver mapa sem login ›</Text></TouchableOpacity>
        </Link>

        <Link
          href={{ pathname: '/login', params: { logado: 'false', nome: 'Visitante' } }}
          asChild
        >
          <TouchableOpacity><Text style={styles.linkSecundario}>Abrir tela de login alternativa</Text></TouchableOpacity>
        </Link>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.bg },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  logo: { width: 82, height: 82, borderRadius: 24, backgroundColor: cores.verde, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: .15, shadowRadius: 10, elevation: 6 },
  logoText: { color: 'white', fontSize: 28, fontWeight: '900' },
  titulo: { color: cores.preto, fontSize: 26, fontWeight: '800', marginTop: 22 },
  subtitulo: { color: cores.cinzaEscuro, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 8 },
  botao: { backgroundColor: cores.verde, marginTop: 28, paddingHorizontal: 24, height: 54, borderRadius: 15, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', width: '100%' },
  textoBotao: { color: 'white', fontSize: 16, fontWeight: '800' },
  rodape: { color: cores.cinzaClaro, fontSize: 11, lineHeight: 16, textAlign: 'center', marginTop: 16 },
  mapaSemLogin: { color: cores.verdeEscuro, fontSize: 14, textAlign: 'center', marginTop: 20, fontWeight: '800' },
  linkSecundario: { color: cores.cinzaEscuro, fontSize: 12, marginTop: 16, textDecorationLine: 'underline' },
  googleIconCircle: { width: 30, height: 30, borderRadius: 15, backgroundColor: cores.branco, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
});

import AppHeader from '@/components/AppHeader';
import BottomNav from '@/components/BottomNav';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Perfil() {
  const params = useLocalSearchParams<{ logado?: string; nome?: string; email?: string; origem?: string }>();
  const estaLogado = params.logado === 'true';
  const nome = estaLogado ? (params.nome || 'Usuário') : 'Visitante';
  const email = estaLogado ? (params.email || 'usuario@gmail.com') : 'Faça login para salvar seus reportes';

  function sairOuEntrar() {
    if (estaLogado) {
      router.replace({
        pathname: '/',
        params: { logado: 'false', nome: 'Visitante' },
      });
    } else {
      router.push({
        pathname: '/login',
        params: { logado: 'false', nome: 'Visitante', origem: 'perfil' },
      });
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top','left','right']}>
      <AppHeader title="Perfil" />
      <View style={styles.body}>
        <Text style={styles.param}>Parâmetro logado recebido: {params.logado ?? 'false'}</Text>
        <View style={styles.userRow}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{estaLogado ? nome.slice(0,2).toUpperCase() : 'VI'}</Text></View>
          <View><Text style={styles.name}>{nome}</Text><Text style={styles.email}>{email}</Text></View>
        </View>
        <View style={styles.stats}>
          <View style={styles.stat}><Text style={styles.num}>{estaLogado ? 12 : 0}</Text><Text style={styles.lbl}>reportes</Text></View>
          <View style={styles.stat}><Text style={styles.num}>{estaLogado ? 8 : 0}</Text><Text style={styles.lbl}>resolvidos</Text></View>
          <View style={styles.stat}><Text style={styles.num}>{estaLogado ? '6 dias' : '-'}</Text><Text style={styles.lbl}>tempo médio</Text></View>
        </View>
        <Text style={styles.section}>Acesso institucional</Text>
        <TouchableOpacity
          style={styles.card}
          onPress={() => router.push({
            pathname: '/prefeitura',
            params: {
              origem: 'perfil',
              tipoUsuario: estaLogado ? 'autenticado' : 'visitante',
              logado: params.logado ?? 'false',
              nome: params.nome ?? 'Visitante',
              email: params.email ?? '',
            },
          })}
        >
          <Text style={styles.cardText}>Sou da prefeitura — abrir painel oficial</Text><Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, !estaLogado && styles.loginButton]} onPress={sairOuEntrar}>
          <Text style={styles.buttonText}>{estaLogado ? 'Sair da conta' : 'Fazer login'}</Text>
        </TouchableOpacity>
      </View>
      <BottomNav active="Perfil" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f8fa' }, body: { flex: 1, padding: 16, gap: 14 }, param: { fontSize: 11, color: '#5b6472', fontStyle: 'italic' }, userRow: { flexDirection: 'row', alignItems: 'center', gap: 12 }, avatar: { width: 54, height: 54, borderRadius: 27, backgroundColor: '#e3e8ee', alignItems: 'center', justifyContent: 'center' }, avatarText: { fontWeight: '800', color: '#5b6472' }, name: { fontSize: 16, fontWeight: '800', color: '#161a20' }, email: { fontSize: 11, color: '#5b6472', marginTop: 2 }, stats: { flexDirection: 'row', gap: 8 }, stat: { flex: 1, backgroundColor: '#fff', borderWidth: 1, borderColor: '#d7dce2', borderRadius: 14, padding: 12, alignItems: 'center' }, num: { fontSize: 16, fontWeight: '800' }, lbl: { fontSize: 10, color: '#5b6472' }, section: { fontSize: 11, fontWeight: '800', color: '#5b6472', textTransform: 'uppercase', marginTop: 6 }, card: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#d7dce2', borderRadius: 14, padding: 15, flexDirection: 'row', justifyContent: 'space-between' }, cardText: { color: '#108245', fontWeight: '800', flex: 1 }, arrow: { color: '#108245', fontSize: 22 }, button: { marginTop: 'auto', backgroundColor: '#d03b3b', borderRadius: 14, padding: 15, alignItems: 'center' }, loginButton: { backgroundColor: '#108245' }, buttonText: { color: '#fff', fontWeight: '800' },
});

import AppHeader from '@/components/AppHeader';
import BottomNav from '@/components/BottomNav';
import { auth } from '@/firebase-config';
import { useAuth } from '@/hooks/use-auth';
import { useOcorrencias } from '@/hooks/use-ocorrencias';
import { sairDoGoogle } from '@/services/google-auth';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from 'firebase/auth';
import { router } from 'expo-router';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Perfil() {
  const { user, carregandoAuth } = useAuth();
  const { ocorrencias } = useOcorrencias();
  const estaLogado = Boolean(user);
  const nome = user?.displayName || 'Visitante';
  const meusReportes = user ? ocorrencias.filter((item) => item.idNotificante === user.uid) : [];
  const resolvidos = meusReportes.filter((item) => item.status === 'Resolvido').length;

  async function sairOuEntrar() {
    if (estaLogado) {
      try {
        // Encerra a sessão do provedor Google e também a sessão do Firebase.
        await sairDoGoogle();
        await signOut(auth);
        router.replace('/');
      } catch {
        Alert.alert('Não foi possível sair', 'Tente novamente.');
      }
    } else {
      router.push({ pathname: '/login', params: { origem: 'perfil' } });
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <AppHeader title="Perfil" />
      <View style={styles.body}>
        <Text style={styles.param}>Sessão vinculada ao Firebase Authentication</Text>
        <View style={styles.userRow}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{estaLogado ? nome.slice(0, 2).toUpperCase() : 'VI'}</Text></View>
          <View style={styles.userText}>
            <Text style={styles.name}>{carregandoAuth ? 'Carregando...' : nome}</Text>
            <Text style={styles.email}>{user?.email || 'Entre com Google para enviar reportes'}</Text>
            {user ? <Text style={styles.uid}>UID: {user.uid.slice(0, 14)}...</Text> : null}
          </View>
        </View>
        <View style={styles.stats}>
          <View style={styles.stat}><Text style={styles.num}>{meusReportes.length}</Text><Text style={styles.lbl}>reportes</Text></View>
          <View style={styles.stat}><Text style={styles.num}>{resolvidos}</Text><Text style={styles.lbl}>resolvidos</Text></View>
          <View style={styles.stat}><Text style={styles.num}>{meusReportes.length ? `${Math.round((resolvidos / meusReportes.length) * 100)}%` : '0%'}</Text><Text style={styles.lbl}>resolução</Text></View>
        </View>

        <Text style={styles.section}>Meus reportes</Text>
        <TouchableOpacity style={styles.card} onPress={() => router.push('/lista-de-reportes')}>
          <View style={styles.cardLeft}><Ionicons name="list-outline" size={20} color="#108245" /><Text style={styles.cardText}>Ver reportes</Text></View>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        <Text style={styles.section}>Acesso institucional</Text>
        <TouchableOpacity
          style={styles.card}
          onPress={() => router.push({
            pathname: '/prefeitura',
            params: {
              origem: 'perfil',
              tipoUsuario: estaLogado ? 'autenticado' : 'visitante',
              logado: estaLogado ? 'true' : 'false',
              nome,
              email: user?.email ?? '',
            },
          })}
        >
          <View style={styles.cardLeft}><Ionicons name="business-outline" size={20} color="#108245" /><Text style={styles.cardText}>Sou da prefeitura — abrir painel oficial</Text></View>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, !estaLogado && styles.loginButton]} onPress={sairOuEntrar} disabled={carregandoAuth}>
          <Text style={styles.buttonText}>{estaLogado ? 'Sair da conta' : 'Fazer login'}</Text>
        </TouchableOpacity>
      </View>
      <BottomNav active="Perfil" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f8fa' },
  body: { flex: 1, padding: 16, gap: 14 },
  param: { fontSize: 11, color: '#5b6472', fontStyle: 'italic' },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  userText: { flex: 1 },
  avatar: { width: 54, height: 54, borderRadius: 27, backgroundColor: '#e3e8ee', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontWeight: '800', color: '#5b6472' },
  name: { fontSize: 16, fontWeight: '800', color: '#161a20' },
  email: { fontSize: 11, color: '#5b6472', marginTop: 2 },
  uid: { fontSize: 9, color: '#8a93a1', marginTop: 3 },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, backgroundColor: '#fff', borderWidth: 1, borderColor: '#d7dce2', borderRadius: 14, padding: 12, alignItems: 'center' },
  num: { fontSize: 16, fontWeight: '800' },
  lbl: { fontSize: 10, color: '#5b6472' },
  section: { fontSize: 11, fontWeight: '800', color: '#5b6472', textTransform: 'uppercase', marginTop: 6 },
  card: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#d7dce2', borderRadius: 14, padding: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  cardText: { color: '#108245', fontWeight: '800', flex: 1, fontSize: 12 },
  arrow: { color: '#108245', fontSize: 22 },
  button: { marginTop: 'auto', backgroundColor: '#d03b3b', borderRadius: 14, padding: 15, alignItems: 'center' },
  loginButton: { backgroundColor: '#108245' },
  buttonText: { color: '#fff', fontWeight: '800' },
});

import AppHeader from '@/components/AppHeader';
import BottomNav from '@/components/BottomNav';
import { useAuth } from '@/hooks/use-auth';
import { useOcorrencias } from '@/hooks/use-ocorrencias';
import { corStatusReporte } from '@/services/google-maps';
import type { Ocorrencia } from '@/types/ocorrencia';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// O Timestamp do Firestore já é convertido em Date pelo serviço antes de chegar à tela.
function formatarData(data: Date | null) {
  return data ? data.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : 'Data indisponível';
}

export default function ListaDeReportes() {
  const { user, carregandoAuth } = useAuth();
  const { ocorrencias, carregando, erro, recarregar } = useOcorrencias(user?.uid ?? '__sem_usuario__');
  const meusReportes = user ? ocorrencias.filter((item) => item.idNotificante === user.uid) : [];

  function abrirDetalhe(item: Ocorrencia) {
    router.push({
      pathname: '/detalhe',
      params: {
        id: item.id,
        titulo: item.titulo,
        endereco: item.endereco,
        descricao: item.descricao ?? '',
        imagemUrl: item.imagemUrl ?? '',
        severidade: item.severidade,
        status: item.status,
        tipo: item.tipo,
        origem: 'lista-de-reportes',
        logado: user ? 'true' : 'false',
        nome: user?.displayName ?? 'Visitante',
        email: user?.email ?? '',
      },
    });
  }

  function renderItem({ item }: { item: Ocorrencia }) {
    const corStatus = corStatusReporte(item.status);
    return (
      <TouchableOpacity style={styles.card} onPress={() => abrirDetalhe(item)} activeOpacity={0.8}>
        <View style={[styles.bolinha, { backgroundColor: corStatus }]} />
        <View style={styles.textos}>
          <Text style={styles.tituloDoReporte}>{item.titulo}</Text>
          {item.descricao ? <Text style={styles.descricao} numberOfLines={2}>{item.descricao}</Text> : null}
          <Text style={styles.endereco}>{item.endereco}</Text>
          <Text style={styles.meta}>{item.tipo} • {item.severidade} • {formatarData(item.criadoEm)}</Text>
          <Text style={[styles.situacao, { color: corStatus }]}>{item.status}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color="#8a93a1" />
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <AppHeader title="Meus reportes" back />
      {erro ? <Text style={styles.error}>Não foi possível carregar as ocorrências. Verifique sua conexão e tente novamente.</Text> : null}
      <FlatList
        contentContainerStyle={meusReportes.length === 0 ? styles.listaVazia : styles.lista}
        data={meusReportes}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        // O RefreshControl chama novamente a consulta ao puxar a lista para baixo.
        refreshControl={<RefreshControl refreshing={carregando} onRefresh={recarregar} tintColor="#108245" colors={['#108245']} />}
        ListEmptyComponent={
          carregando || carregandoAuth
            ? <ActivityIndicator color="#108245" size="large" />
            : !user
              ? <View style={styles.emptyState}><Text style={styles.vazio}>Entre para ver seus reportes.</Text><TouchableOpacity style={styles.loginButton} onPress={() => router.push({ pathname: '/login', params: { origem: 'lista-de-reportes' } })}><Text style={styles.loginButtonText}>Fazer login</Text></TouchableOpacity></View>
              : <Text style={styles.vazio}>Você ainda não enviou reportes.</Text>
        }
      />
      <BottomNav active="Perfil" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f8fa' },
  error: { color: '#b42318', fontSize: 11, marginHorizontal: 16, marginBottom: 8 },
  lista: { padding: 16, paddingTop: 4, gap: 10 },
  listaVazia: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  card: { flexDirection: 'row', alignItems: 'flex-start', gap: 11, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#d7dce2', padding: 14 },
  bolinha: { width: 10, height: 10, borderRadius: 5, marginTop: 5 },
  textos: { flex: 1, gap: 3 },
  tituloDoReporte: { fontSize: 15, fontWeight: '800', color: '#161a20' },
  descricao: { fontSize: 12, color: '#5b6472', lineHeight: 17 },
  endereco: { fontSize: 12, color: '#344054', marginTop: 2 },
  meta: { fontSize: 10, color: '#8a93a1', marginTop: 2 },
  situacao: { fontSize: 11, fontWeight: '800', marginTop: 3 },
  vazio: { color: '#5b6472', textAlign: 'center' },
  emptyState: { alignItems: 'center', gap: 14 },
  loginButton: { backgroundColor: '#108245', borderRadius: 12, paddingHorizontal: 18, paddingVertical: 11 },
  loginButtonText: { color: '#fff', fontWeight: '800', fontSize: 12 },
});

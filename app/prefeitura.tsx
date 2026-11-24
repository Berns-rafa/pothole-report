import AppHeader from '@/components/AppHeader';
import { useOcorrencias } from '@/hooks/use-ocorrencias';
import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Prefeitura() {
  const params = useLocalSearchParams<{ origem?: string; tipoUsuario?: string; logado?: string; nome?: string; email?: string }>();
  const { ocorrencias, carregando, erro } = useOcorrencias();
  const abertos = ocorrencias.filter((item) => item.status === 'Aberto').length;
  const emExecucao = ocorrencias.filter((item) => item.status === 'Em execução').length;
  const resolvidos = ocorrencias.filter((item) => item.status === 'Resolvido').length;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <AppHeader title="Secretaria de Obras" back />
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.param}>Parâmetros recebidos: origem = {params.origem ?? 'direto'} • usuário = {params.tipoUsuario ?? 'não informado'}</Text>
        <View style={styles.official}><Text style={styles.officialText}>PAINEL OFICIAL</Text></View>
        <View style={styles.filters}>
          <Text style={styles.active}>Novas ({abertos})</Text>
          <Text>Em execução ({emExecucao})</Text>
          <Text>Resolvidas ({resolvidos})</Text>
        </View>
        {carregando ? <ActivityIndicator color="#108245" /> : null}
        {erro ? <Text style={styles.error}>Não foi possível consultar os reportes no Firebase. Confira a conexão, as regras e o índice do Firestore.</Text> : null}
        {!carregando && ocorrencias.length === 0 && !erro ? <Text style={styles.empty}>Nenhum reporte cadastrado no Firestore.</Text> : null}
        {ocorrencias.map((r) => (
          <TouchableOpacity
            key={r.id}
            style={styles.card}
            onPress={() => router.push({
              pathname: '/detalhe',
              params: {
                id: r.id,
                titulo: r.titulo,
                endereco: r.endereco,
                descricao: r.descricao ?? '',
                severidade: r.severidade,
                status: r.status,
                tipo: r.tipo,
                diasAberto: String(r.diasAberto),
                origem: 'prefeitura',
                logado: params.logado ?? 'false',
                nome: params.nome ?? 'Visitante',
                email: params.email ?? '',
              },
            })}
          >
            <View style={styles.thumb} />
            <View style={styles.cardBody}>
              <Text style={styles.address}>{r.titulo}</Text>
              <Text style={styles.addressSecondary}>{r.endereco}</Text>
              <Text style={[styles.meta, r.severidade === 'Grave' && { color: '#d03b3b' }]}>{r.severidade} • {r.status} • {r.diasAberto} dias</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        ))}
        <Text style={styles.section}>Ação rápida — alteração de status</Text>
        <Text style={styles.actionHint}>A atividade do Firebase não implementa permissões nem atualização de status pela prefeitura. Por segurança, esses botões permanecem apenas informativos.</Text>
        <View style={styles.actions}><View style={styles.outline}><Text style={styles.outlineText}>Reconhecer</Text></View><View style={styles.outline}><Text style={styles.outlineText}>Em execução</Text></View><View style={styles.primary}><Text style={styles.primaryText}>Resolvida</Text></View></View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f8fa' },
  body: { padding: 16, gap: 10 },
  param: { fontSize: 11, color: '#5b6472', fontStyle: 'italic' },
  official: { alignSelf: 'flex-start', backgroundColor: '#e2f5ea', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 7 },
  officialText: { color: '#108245', fontSize: 10, fontWeight: '900' },
  filters: { flexDirection: 'row', gap: 14, alignItems: 'center', paddingVertical: 6, flexWrap: 'wrap' },
  active: { color: '#108245', fontWeight: '800' },
  error: { color: '#b42318', fontSize: 11 },
  empty: { color: '#5b6472', textAlign: 'center', padding: 20 },
  card: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#d7dce2', borderRadius: 14, padding: 10, flexDirection: 'row', alignItems: 'center', gap: 10 },
  thumb: { width: 46, height: 46, borderRadius: 10, backgroundColor: '#cfd8e3' },
  cardBody: { flex: 1 },
  address: { fontWeight: '800', color: '#161a20', fontSize: 12 },
  addressSecondary: { color: '#5b6472', fontSize: 11, marginTop: 2 },
  meta: { color: '#5b6472', fontSize: 10, marginTop: 3 },
  arrow: { fontSize: 22, color: '#8a93a1' },
  section: { fontSize: 11, textTransform: 'uppercase', fontWeight: '800', color: '#5b6472', marginTop: 8 },
  actionHint: { fontSize: 11, lineHeight: 16, color: '#8a93a1' },
  actions: { flexDirection: 'row', gap: 6 },
  outline: { flex: 1, padding: 11, borderRadius: 12, borderWidth: 1, borderColor: '#d7dce2', backgroundColor: '#fff', alignItems: 'center' },
  outlineText: { fontSize: 10, fontWeight: '700' },
  primary: { flex: 1, padding: 11, borderRadius: 12, backgroundColor: '#108245', alignItems: 'center' },
  primaryText: { color: '#fff', fontSize: 10, fontWeight: '800' },
});

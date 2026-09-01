import AppHeader from '@/components/AppHeader';
import { reports } from '@/data/reports';
import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Prefeitura() {
  const params = useLocalSearchParams<{ origem?: string; tipoUsuario?: string; logado?: string; nome?: string; email?: string }>();
  return (
    <SafeAreaView style={styles.container} edges={['top','left','right']}>
      <AppHeader title="Secretaria de Obras" back />
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.param}>Parâmetros recebidos: origem = {params.origem ?? 'direto'} • usuário = {params.tipoUsuario ?? 'não informado'}</Text>
        <View style={styles.official}><Text style={styles.officialText}>PAINEL OFICIAL</Text></View>
        <View style={styles.filters}><Text style={styles.active}>Novas ({reports.filter(r => r.status === 'Aberto').length})</Text><Text>Em execução ({reports.filter(r => r.status === 'Em execução').length})</Text><Text>Resolvidas</Text></View>
        {reports.map(r => <TouchableOpacity key={r.id} style={styles.card} onPress={() => router.push({ pathname: '/detalhe', params: { id: r.id, origem: 'prefeitura', endereco: r.endereco, logado: params.logado ?? 'false', nome: params.nome ?? 'Visitante', email: params.email ?? '' } })}><View style={styles.thumb} /><View style={styles.cardBody}><Text style={styles.address}>{r.endereco}</Text><Text style={[styles.meta, r.severidade === 'Grave' && { color: '#d03b3b' }]}>{r.severidade} • {r.status} • {r.diasAberto} dias</Text></View><Text style={styles.arrow}>›</Text></TouchableOpacity>)}
        <Text style={styles.section}>Ação rápida — ocorrência selecionada</Text>
        <View style={styles.actions}><TouchableOpacity style={styles.outline}><Text style={styles.outlineText}>Reconhecer</Text></TouchableOpacity><TouchableOpacity style={styles.outline}><Text style={styles.outlineText}>Em execução</Text></TouchableOpacity><TouchableOpacity style={styles.primary}><Text style={styles.primaryText}>Resolvida</Text></TouchableOpacity></View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f8fa' }, body: { padding: 16, gap: 10 }, param: { fontSize: 11, color: '#5b6472', fontStyle: 'italic' }, official: { alignSelf: 'flex-start', backgroundColor: '#e2f5ea', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 7 }, officialText: { color: '#108245', fontSize: 10, fontWeight: '900' }, filters: { flexDirection: 'row', gap: 14, alignItems: 'center', paddingVertical: 6 }, active: { color: '#108245', fontWeight: '800' }, card: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#d7dce2', borderRadius: 14, padding: 10, flexDirection: 'row', alignItems: 'center', gap: 10 }, thumb: { width: 46, height: 46, borderRadius: 10, backgroundColor: '#cfd8e3' }, cardBody: { flex: 1 }, address: { fontWeight: '800', color: '#161a20', fontSize: 12 }, meta: { color: '#5b6472', fontSize: 10, marginTop: 3 }, arrow: { fontSize: 22, color: '#8a93a1' }, section: { fontSize: 11, textTransform: 'uppercase', fontWeight: '800', color: '#5b6472', marginTop: 8 }, actions: { flexDirection: 'row', gap: 6 }, outline: { flex: 1, padding: 11, borderRadius: 12, borderWidth: 1, borderColor: '#d7dce2', backgroundColor: '#fff', alignItems: 'center' }, outlineText: { fontSize: 10, fontWeight: '700' }, primary: { flex: 1, padding: 11, borderRadius: 12, backgroundColor: '#108245', alignItems: 'center' }, primaryText: { color: '#fff', fontSize: 10, fontWeight: '800' },
});

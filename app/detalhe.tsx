import AppHeader from '@/components/AppHeader';
import BottomNav from '@/components/BottomNav';
import { reports } from '@/data/reports';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Detalhe() {
  const params = useLocalSearchParams<{ id?: string; origem?: string; endereco?: string; severidade?: string; descricao?: string; logado?: string; nome?: string; email?: string }>();
  const report = reports.find(r => r.id === params.id);
  const status = report?.status ?? 'Aberto';
  const endereco = params.endereco ?? report?.endereco ?? 'Endereço não informado';
  const severidade = params.severidade ?? report?.severidade ?? 'Moderado';

  return (
    <SafeAreaView style={styles.container} edges={['top','left','right']}>
      <AppHeader title={`Ocorrência #${params.id ?? 'A1B2'}`} back />
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.param}>Parâmetros: origem = {params.origem ?? 'direto'} • severidade = {severidade}</Text>
        <View style={styles.photo}><Ionicons name="image-outline" size={46} color="#fff" /><Text style={styles.photoText}>Foto do buraco</Text></View>
        <View style={styles.statusRow}><View style={styles.badge}><Text style={styles.badgeText}>{status}</Text></View><Text style={styles.muted}>Aberta há {report?.diasAberto ?? 0} dias</Text></View>
        <View style={styles.card}><Ionicons name="location-outline" size={20} color="#8a93a1" /><Text style={styles.cardText}>{endereco}</Text></View>
        <Text style={styles.title}>Histórico</Text>
        {['Reporte criado pelo cidadão', 'Prefeitura reconheceu a ocorrência', status === 'Resolvido' ? 'Ocorrência resolvida' : 'Aguardando próxima atualização'].map((item, i) => <View style={styles.timeline} key={item}><View style={[styles.dot, i === 2 && { backgroundColor: '#d7dce2' }]} /><View><Text style={styles.timelineTitle}>{item}</Text><Text style={styles.muted}>{i === 0 ? 'Hoje' : i === 1 ? 'Ontem' : 'Em andamento'}</Text></View></View>)}
        {params.descricao ? <View style={styles.card}><Text style={styles.cardText}>{params.descricao}</Text></View> : null}
        <View style={styles.actions}><TouchableOpacity style={styles.outline}><Ionicons name="heart-outline" size={18} /><Text>Apoiar ({report?.apoios ?? 1})</Text></TouchableOpacity><TouchableOpacity style={styles.outline}><Ionicons name="chatbubble-outline" size={18} /><Text>Comentar</Text></TouchableOpacity></View>
      </ScrollView>
      <BottomNav active="Mapa" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f8fa' }, body: { padding: 16, gap: 12 }, param: { fontSize: 11, color: '#5b6472', fontStyle: 'italic' }, photo: { height: 190, borderRadius: 18, backgroundColor: '#a9b8c9', alignItems: 'center', justifyContent: 'center' }, photoText: { color: '#fff', fontWeight: '700', marginTop: 5 }, statusRow: { flexDirection: 'row', alignItems: 'center', gap: 10 }, badge: { backgroundColor: '#9c6209', borderRadius: 7, paddingHorizontal: 10, paddingVertical: 5 }, badgeText: { color: '#fff', fontSize: 10, fontWeight: '800', textTransform: 'uppercase' }, muted: { color: '#8a93a1', fontSize: 11 }, card: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#d7dce2', padding: 13, flexDirection: 'row', alignItems: 'center', gap: 8 }, cardText: { color: '#161a20', flex: 1 }, title: { fontSize: 11, textTransform: 'uppercase', fontWeight: '800', color: '#5b6472' }, timeline: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' }, dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#108245', marginTop: 4 }, timelineTitle: { fontSize: 12, fontWeight: '700', color: '#161a20' }, actions: { flexDirection: 'row', gap: 8 }, outline: { flex: 1, borderWidth: 1, borderColor: '#d7dce2', backgroundColor: '#fff', padding: 12, borderRadius: 13, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 },
});

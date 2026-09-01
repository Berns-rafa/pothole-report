import type { Report } from '@/data/reports';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { MapRegion } from './ReportMap';

type Props = {
  region: MapRegion;
  reports: Report[];
  onRegionChange: (region: MapRegion) => void;
  onOpenReport: (report: Report) => void;
};

function pinPosition(index: number) {
  const positions = [
    { top: '19%', left: '23%' },
    { top: '43%', left: '58%' },
    { top: '67%', left: '34%' },
    { top: '30%', left: '78%' },
    { top: '72%', left: '73%' },
  ] as const;
  return positions[index % positions.length];
}

export default function ReportMapWeb({ reports, onOpenReport }: Props) {
  return (
    <View style={styles.map}>
      <View style={[styles.road, styles.roadVertical]} />
      <View style={[styles.road, styles.roadHorizontalOne]} />
      <View style={[styles.road, styles.roadHorizontalTwo]} />
      <View style={styles.cityLabel}>
        <Ionicons name="location-outline" size={15} color="#108245" />
        <Text style={styles.cityText}>Cuiabá, MT • visualização web</Text>
      </View>

      {reports.map((report, index) => {
        const pos = pinPosition(index);
        const color = report.status === 'Aberto' ? '#d03b3b' : report.status === 'Em execução' ? '#9c6209' : '#1f66c4';
        return (
          <TouchableOpacity
            key={report.id}
            accessibilityRole="button"
            accessibilityLabel={`Abrir ocorrência ${report.id}`}
            onPress={() => onOpenReport(report)}
            style={[styles.pin, { top: pos.top, left: pos.left }]}
          >
            <Ionicons name="location" size={34} color={color} />
          </TouchableOpacity>
        );
      })}

      <View style={styles.webHint}>
        <Text style={styles.webHintTitle}>Mapa demonstrativo no localhost</Text>
        <Text style={styles.webHintText}>Clique nos pinos. No Android/iOS, esta área usa o mapa nativo e o GPS.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  map: { flex: 1, position: 'relative', backgroundColor: '#e3ecdf', overflow: 'hidden' },
  road: { position: 'absolute', backgroundColor: '#fff', opacity: 0.95 },
  roadVertical: { width: 20, top: 0, bottom: 0, left: '48%' },
  roadHorizontalOne: { height: 18, left: 0, right: 0, top: '31%' },
  roadHorizontalTwo: { height: 18, left: 0, right: 0, top: '63%' },
  cityLabel: { position: 'absolute', top: 12, left: 12, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#ffffffee', paddingHorizontal: 10, paddingVertical: 7, borderRadius: 10 },
  cityText: { fontSize: 11, color: '#344054', fontWeight: '700' },
  pin: { position: 'absolute', marginLeft: -17, marginTop: -34, zIndex: 3 },
  webHint: { position: 'absolute', right: 12, bottom: 44, maxWidth: 230, backgroundColor: '#ffffffee', padding: 10, borderRadius: 12 },
  webHintTitle: { fontSize: 11, fontWeight: '800', color: '#161a20' },
  webHintText: { marginTop: 2, fontSize: 10, lineHeight: 14, color: '#5b6472' },
});

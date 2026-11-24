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

/** Converte coordenadas geográficas em posições percentuais dentro do mapa demonstrativo web. */
function projetarCoordenadas(report: Report, region: MapRegion) {
  const largura = Math.max(region.longitudeDelta, 0.0001);
  const altura = Math.max(region.latitudeDelta, 0.0001);
  const esquerda = ((report.longitude - (region.longitude - largura / 2)) / largura) * 100;
  const topo = (((region.latitude + altura / 2) - report.latitude) / altura) * 100;

  // Mantém apenas os reportes que estão dentro da região atualmente exibida.
  if (esquerda < 0 || esquerda > 100 || topo < 0 || topo > 100) return null;
  return { left: `${esquerda}%` as `${number}%`, top: `${topo}%` as `${number}%` };
}

export default function ReportMapWeb({ region, reports, onOpenReport }: Props) {
  const reportesVisiveis = reports
    .map((report) => ({ report, posicao: projetarCoordenadas(report, region) }))
    .filter((item): item is { report: Report; posicao: { left: `${number}%`; top: `${number}%` } } => item.posicao !== null);

  return (
    <View style={styles.map}>
      <View style={[styles.road, styles.roadVertical]} />
      <View style={[styles.road, styles.roadHorizontalOne]} />
      <View style={[styles.road, styles.roadHorizontalTwo]} />
      <View style={styles.cityLabel}>
        <Ionicons name="location-outline" size={15} color="#108245" />
        <Text style={styles.cityText}>Pinos posicionados pelas coordenadas reais</Text>
      </View>

      {reportesVisiveis.map(({ report, posicao }) => {
        const color = report.status === 'Aberto' ? '#d03b3b' : report.status === 'Em execução' ? '#9c6209' : '#1f66c4';
        return (
          <TouchableOpacity
            key={report.id}
            accessibilityRole="button"
            accessibilityLabel={`Abrir reporte ${report.titulo}`}
            onPress={() => onOpenReport(report)}
            style={[styles.pin, posicao]}
          >
            <Ionicons name="location" size={34} color={color} />
          </TouchableOpacity>
        );
      })}

      <View style={styles.webHint}>
        <Text style={styles.webHintTitle}>Visualização de mapa para navegador</Text>
        <Text style={styles.webHintText}>Os pinos usam latitude e longitude dos documentos do Firestore. No Android/iOS, o mapa nativo mostra os pontos geográficos.</Text>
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

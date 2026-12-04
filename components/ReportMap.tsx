import type { Report } from '@/data/reports';
import { corStatusReporte, obterChaveGoogleMaps, simboloStatusReporte } from '@/services/google-maps';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

export type MapRegion = {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
};

type Props = {
  region: MapRegion;
  reports: Report[];
  onRegionChange: (region: MapRegion) => void;
  onOpenReport: (report: Report) => void;
  onSelectLocation?: (location: { latitude: number; longitude: number }) => void;
};

function regioesIguais(a: MapRegion, b: MapRegion): boolean {
  return (
    Math.abs(a.latitude - b.latitude) < 0.00005 &&
    Math.abs(a.longitude - b.longitude) < 0.00005 &&
    Math.abs(a.latitudeDelta - b.latitudeDelta) < 0.0001 &&
    Math.abs(a.longitudeDelta - b.longitudeDelta) < 0.0001
  );
}

export default function ReportMap({ region, reports, onRegionChange, onOpenReport, onSelectLocation }: Props) {
  const mapRef = useRef<MapView | null>(null);
  const ultimaRegiaoMapaRef = useRef<MapRegion>(region);
  const chaveConfigurada = Boolean(obterChaveGoogleMaps(Platform.OS === 'ios' ? 'ios' : 'android'));
  const provider = Platform.OS === 'android' || chaveConfigurada ? PROVIDER_GOOGLE : undefined;

  useEffect(() => {
    if (!regioesIguais(region, ultimaRegiaoMapaRef.current)) {
      ultimaRegiaoMapaRef.current = region;
      mapRef.current?.animateToRegion(region, 350);
    }
  }, [region]);

  const reportesValidos = reports.filter(
    (report) => Number.isFinite(report.latitude) && Number.isFinite(report.longitude)
  );

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        provider={provider}
        style={StyleSheet.absoluteFill}
        initialRegion={region}
        onRegionChangeComplete={(novaRegiao) => {
          ultimaRegiaoMapaRef.current = novaRegiao;
          onRegionChange(novaRegiao);
        }}
        onPress={onSelectLocation ? (event) => onSelectLocation(event.nativeEvent.coordinate) : undefined}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {reportesValidos.map((report) => (
          <Marker
            key={report.id}
            coordinate={{ latitude: report.latitude, longitude: report.longitude }}
            anchor={{ x: 0.5, y: 0.5 }}
            title={report.titulo || report.endereco}
            description={`${report.status} • ${report.severidade} • Toque para abrir`}
            onCalloutPress={() => onOpenReport(report)}
          >
            <View style={[styles.reportMarker, { backgroundColor: corStatusReporte(report.status) }]}>
              <Ionicons
                name={simboloStatusReporte(report.status)}
                size={18}
                color={report.status === 'Em execução' ? '#3b2f00' : '#fff'}
              />
            </View>
          </Marker>
        ))}
      </MapView>

      {!chaveConfigurada ? (
        <View style={styles.warningBanner}>
          <Text style={styles.warningText}>
            O mapa não está disponível no momento. Consulte as ocorrências pela lista.
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  reportMarker: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: '#fff', alignItems: 'center', justifyContent: 'center', elevation: 5 },
  warningBanner: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    backgroundColor: '#fff7ed',
    borderColor: '#fdba74',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  warningText: {
    fontSize: 11,
    color: '#9a3412',
    fontWeight: '600',
  },
});

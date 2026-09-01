import type { Report } from '@/data/reports';
import MapView, { Marker } from 'react-native-maps';
import { StyleSheet } from 'react-native';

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
};

export default function ReportMap({ region, reports, onRegionChange, onOpenReport }: Props) {
  return (
    <MapView
      style={StyleSheet.absoluteFill}
      region={region}
      onRegionChangeComplete={onRegionChange}
      showsUserLocation
    >
      {reports.map((report) => (
        <Marker
          key={report.id}
          coordinate={{ latitude: report.latitude, longitude: report.longitude }}
          pinColor={report.status === 'Aberto' ? '#d03b3b' : report.status === 'Em execução' ? '#9c6209' : '#1f66c4'}
          title={report.endereco}
          description={`${report.status} • ${report.severidade}`}
          onCalloutPress={() => onOpenReport(report)}
        />
      ))}
    </MapView>
  );
}

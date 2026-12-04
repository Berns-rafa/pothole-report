import type { Report } from '@/data/reports';
import {
  aoFalharAutenticacaoWeb,
  carregarGoogleMapsWeb,
  corStatusReporte,
  obterChaveGoogleMaps,
  simboloStatusReporte,
  type SimboloStatusReporte,
  type GoogleInfoWindowInstance,
  type GoogleMapInstance,
  type GoogleMarkerInstance,
} from '@/services/google-maps';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { MapRegion } from './ReportMap';

type Props = {
  region: MapRegion;
  reports: Report[];
  onRegionChange: (region: MapRegion) => void;
  onOpenReport: (report: Report) => void;
  onSelectLocation?: (location: { latitude: number; longitude: number }) => void;
};

function deltaParaZoom(latitudeDelta: number): number {
  const delta = Math.max(latitudeDelta, 0.0005);
  return Math.min(20, Math.max(3, Math.round(Math.log2(360 / delta))));
}

function regioesIguais(a: MapRegion, b: MapRegion): boolean {
  return (
    Math.abs(a.latitude - b.latitude) < 0.00005 &&
    Math.abs(a.longitude - b.longitude) < 0.00005 &&
    Math.abs(a.latitudeDelta - b.latitudeDelta) < 0.0001 &&
    Math.abs(a.longitudeDelta - b.longitudeDelta) < 0.0001
  );
}

function criarIconeMarcador(status: Report['status']) {
  const cor = corStatusReporte(status);
  const corIcone = status === 'Em execução' ? '#3b2f00' : '#ffffff';
  const simbolos: Record<SimboloStatusReporte, string> = {
    'alert-circle-outline': `<circle cx="16" cy="15" r="7" fill="none" stroke="${corIcone}" stroke-width="1.8"/><path d="M16 11v5" stroke="${corIcone}" stroke-width="1.8" stroke-linecap="round"/><circle cx="16" cy="19" r="1" fill="${corIcone}"/>`,
    'time-outline': `<circle cx="16" cy="15" r="7" fill="none" stroke="${corIcone}" stroke-width="1.8"/><path d="M16 11v4l3 2" fill="none" stroke="${corIcone}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
    'checkmark-circle-outline': `<circle cx="16" cy="15" r="7" fill="none" stroke="${corIcone}" stroke-width="1.8"/><path d="m12.5 15 2.3 2.3 4.5-4.7" fill="none" stroke="${corIcone}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
  };
  const icone = simbolos[simboloStatusReporte(status)];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="46" viewBox="0 0 32 42"><path d="M16 0C7.16 0 0 7.16 0 16c0 12 16 26 16 26s16-14 16-26C32 7.16 24.84 0 16 0z" fill="${cor}" stroke="#ffffff" stroke-width="2"/>${icone}</svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function criarConteudoInfoWindow(report: Report, onOpenReport: (report: Report) => void): HTMLElement {
  const container = document.createElement('div');
  container.style.fontFamily = 'system-ui, -apple-system, sans-serif';
  container.style.maxWidth = '220px';
  container.style.padding = '2px 4px';

  const titulo = document.createElement('div');
  titulo.textContent = report.titulo || report.endereco;
  titulo.style.fontWeight = '700';
  titulo.style.fontSize = '13px';
  titulo.style.color = '#161a20';
  container.appendChild(titulo);

  const endereco = document.createElement('div');
  endereco.textContent = report.endereco;
  endereco.style.fontSize = '11px';
  endereco.style.color = '#5b6472';
  endereco.style.marginTop = '3px';
  container.appendChild(endereco);

  const meta = document.createElement('div');
  meta.textContent = `${report.status} • ${report.severidade}`;
  meta.style.fontSize = '11px';
  meta.style.fontWeight = '600';
  meta.style.color = corStatusReporte(report.status);
  meta.style.marginTop = '4px';
  container.appendChild(meta);

  const botao = document.createElement('button');
  botao.type = 'button';
  botao.textContent = 'Ver detalhes';
  botao.style.marginTop = '8px';
  botao.style.padding = '6px 10px';
  botao.style.borderRadius = '8px';
  botao.style.border = 'none';
  botao.style.backgroundColor = '#108245';
  botao.style.color = '#ffffff';
  botao.style.fontWeight = '700';
  botao.style.fontSize = '11px';
  botao.style.cursor = 'pointer';
  botao.onclick = () => onOpenReport(report);
  container.appendChild(botao);

  return container;
}

/** Converte coordenadas geográficas para o fallback visual caso a chave ainda não esteja configurada. */
function projetarCoordenadas(report: Report, region: MapRegion) {
  const largura = Math.max(region.longitudeDelta, 0.0001);
  const altura = Math.max(region.latitudeDelta, 0.0001);
  const esquerda = ((report.longitude - (region.longitude - largura / 2)) / largura) * 100;
  const topo = (((region.latitude + altura / 2) - report.latitude) / altura) * 100;

  if (esquerda < 0 || esquerda > 100 || topo < 0 || topo > 100) return null;
  return { left: `${esquerda}%` as `${number}%`, top: `${topo}%` as `${number}%` };
}

export default function ReportMapWeb({ region, reports, onRegionChange, onOpenReport, onSelectLocation }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapaRef = useRef<GoogleMapInstance | null>(null);
  const infoWindowRef = useRef<GoogleInfoWindowInstance | null>(null);
  const marcadoresRef = useRef<GoogleMarkerInstance[]>([]);
  const ultimaRegiaoRef = useRef<MapRegion>(region);
  const onRegionChangeRef = useRef(onRegionChange);
  const onOpenReportRef = useRef(onOpenReport);
  const onSelectLocationRef = useRef(onSelectLocation);
  const [fallbackSize, setFallbackSize] = useState({ width: 0, height: 0 });

  onRegionChangeRef.current = onRegionChange;
  onOpenReportRef.current = onOpenReport;
  onSelectLocationRef.current = onSelectLocation;

  const chaveGoogleMaps = obterChaveGoogleMaps('web');
  const [estadoMapa, setEstadoMapa] = useState<'carregando' | 'pronto' | 'sem-chave' | 'erro'>(
    chaveGoogleMaps ? 'carregando' : 'sem-chave'
  );
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);

  useEffect(() => {
    if (!chaveGoogleMaps) {
      setEstadoMapa('sem-chave');
      return;
    }

    let cancelado = false;
    let listenerIdle: unknown = null;
    let listenerClick: unknown = null;
    setEstadoMapa('carregando');
    setMensagemErro(null);

    const cancelarAuthListener = aoFalharAutenticacaoWeb(() => {
      if (cancelado) return;
      setEstadoMapa('erro');
      setMensagemErro('Não foi possível carregar o mapa. Consulte as ocorrências pela lista.');
    });

    carregarGoogleMapsWeb()
      .then((google) => {
        if (cancelado || !containerRef.current) return;

        const mapa = new google.maps.Map(containerRef.current, {
          center: { lat: region.latitude, lng: region.longitude },
          zoom: deltaParaZoom(region.latitudeDelta),
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          gestureHandling: 'greedy',
        });

        mapaRef.current = mapa;
        infoWindowRef.current = new google.maps.InfoWindow();
        setEstadoMapa('pronto');

        listenerIdle = mapa.addListener('idle', () => {
          const centro = mapa.getCenter();
          if (!centro) return;
          const bounds = mapa.getBounds();
          let latitudeDelta = ultimaRegiaoRef.current.latitudeDelta;
          let longitudeDelta = ultimaRegiaoRef.current.longitudeDelta;
          if (bounds) {
            const ne = bounds.getNorthEast();
            const sw = bounds.getSouthWest();
            latitudeDelta = Math.max(0.001, Math.abs(ne.lat() - sw.lat()));
            longitudeDelta = Math.max(0.001, Math.abs(ne.lng() - sw.lng()));
          }
          const novaRegiao: MapRegion = {
            latitude: centro.lat(),
            longitude: centro.lng(),
            latitudeDelta,
            longitudeDelta,
          };
          if (!regioesIguais(novaRegiao, ultimaRegiaoRef.current)) {
            ultimaRegiaoRef.current = novaRegiao;
            onRegionChangeRef.current(novaRegiao);
          }
        });
        listenerClick = mapa.addListener('click', (event) => {
          const ponto = event?.latLng;
          if (!ponto) return;
          onSelectLocationRef.current?.({ latitude: ponto.lat(), longitude: ponto.lng() });
        });
      })
      .catch((erro: unknown) => {
        if (cancelado) return;
        console.warn('Falha ao carregar mapa:', erro);
        setEstadoMapa('erro');
        setMensagemErro('Não foi possível carregar o mapa. Consulte as ocorrências pela lista.');
      });

    return () => {
      cancelado = true;
      cancelarAuthListener();
      if (listenerIdle && typeof window !== 'undefined' && window.google?.maps?.event) {
        window.google.maps.event.removeListener(listenerIdle);
      }
      if (listenerClick && typeof window !== 'undefined' && window.google?.maps?.event) {
        window.google.maps.event.removeListener(listenerClick);
      }
      marcadoresRef.current.forEach((m) => m.setMap(null));
      marcadoresRef.current = [];
      infoWindowRef.current?.close();
      mapaRef.current = null;
    };
    // Inicializa o mapa quando a chave estiver disponível.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chaveGoogleMaps]);

  useEffect(() => {
    const mapa = mapaRef.current;
    if (!mapa || estadoMapa !== 'pronto') return;
    if (!regioesIguais(region, ultimaRegiaoRef.current)) {
      ultimaRegiaoRef.current = region;
      mapa.panTo({ lat: region.latitude, lng: region.longitude });
      const novoZoom = deltaParaZoom(region.latitudeDelta);
      if (mapa.getZoom() !== novoZoom) {
        mapa.setZoom(novoZoom);
      }
    }
  }, [region, estadoMapa]);

  useEffect(() => {
    const mapa = mapaRef.current;
    const google = typeof window !== 'undefined' ? window.google : undefined;
    if (!mapa || !google?.maps || estadoMapa !== 'pronto') return;

    marcadoresRef.current.forEach((m) => m.setMap(null));
    marcadoresRef.current = [];

    const reportesValidos = reports.filter(
      (report) => Number.isFinite(report.latitude) && Number.isFinite(report.longitude)
    );

    marcadoresRef.current = reportesValidos.map((report) => {
      const marcador = new google.maps.Marker({
        map: mapa,
        position: { lat: report.latitude, lng: report.longitude },
        title: report.titulo || report.endereco,
        icon: {
          url: criarIconeMarcador(report.status),
        },
      });

      marcador.addListener('click', () => {
        const info = infoWindowRef.current;
        if (!info) return;
        info.setContent(criarConteudoInfoWindow(report, onOpenReportRef.current));
        info.open({ map: mapa, anchor: marcador });
      });

      return marcador;
    });
  }, [reports, estadoMapa]);

  if (estadoMapa === 'sem-chave' || estadoMapa === 'erro') {
    const reportesVisiveis = reports
      .map((report) => ({ report, posicao: projetarCoordenadas(report, region) }))
      .filter((item): item is { report: Report; posicao: { left: `${number}%`; top: `${number}%` } } => item.posicao !== null);

    return (
      <Pressable
        style={styles.map}
        onLayout={(event) => setFallbackSize({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height })}
        onPress={(event) => {
          const selecionar = onSelectLocationRef.current;
          if (!selecionar || !fallbackSize.width || !fallbackSize.height) return;
          const x = Math.max(0, Math.min(1, event.nativeEvent.locationX / fallbackSize.width));
          const y = Math.max(0, Math.min(1, event.nativeEvent.locationY / fallbackSize.height));
          selecionar({
            latitude: region.latitude + (0.5 - y) * region.latitudeDelta,
            longitude: region.longitude + (x - 0.5) * region.longitudeDelta,
          });
        }}
      >
        <View pointerEvents="none" style={[styles.road, styles.roadVertical]} />
        <View pointerEvents="none" style={[styles.road, styles.roadHorizontalOne]} />
        <View pointerEvents="none" style={[styles.road, styles.roadHorizontalTwo]} />
        <View pointerEvents="none" style={styles.cityLabel}>
          <Ionicons name="location-outline" size={15} color="#108245" />
          <Text style={styles.cityText}>{onSelectLocation ? 'Toque no ponto do buraco' : 'Toque em um marcador para ver o buraco'}</Text>
        </View>

        {reportesVisiveis.map(({ report, posicao }) => (
          <TouchableOpacity
            key={report.id}
            accessibilityRole="button"
            accessibilityLabel={`Abrir reporte ${report.titulo}`}
            onPress={() => onOpenReport(report)}
            style={[styles.pin, posicao]}
          >
            <View style={[styles.fallbackPinBody, { backgroundColor: corStatusReporte(report.status) }]}>
              <Ionicons name={simboloStatusReporte(report.status)} size={17} color={report.status === 'Em execução' ? '#3b2f00' : '#fff'} />
            </View>
          </TouchableOpacity>
        ))}

        <View pointerEvents="none" style={styles.webHint}>
          <Text style={styles.webHintTitle}>Visualização simplificada do mapa</Text>
          <Text style={styles.webHintText}>
            {mensagemErro ?? (onSelectLocation ? 'Toque no ponto do buraco para selecioná-lo.' : 'Toque em um marcador para ver os detalhes da ocorrência.')}
          </Text>
        </View>
      </Pressable>
    );
  }

  return (
    <View style={styles.map}>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
      {estadoMapa === 'carregando' ? (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator color="#108245" />
          <Text style={styles.loadingText}>Carregando mapa...</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  map: { flex: 1, position: 'relative', backgroundColor: '#e3ecdf', overflow: 'hidden' },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#f6f8fa',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  loadingText: { fontSize: 12, color: '#5b6472', fontWeight: '600' },
  road: { position: 'absolute', backgroundColor: '#fff', opacity: 0.95 },
  roadVertical: { width: 20, top: 0, bottom: 0, left: '48%' },
  roadHorizontalOne: { height: 18, left: 0, right: 0, top: '31%' },
  roadHorizontalTwo: { height: 18, left: 0, right: 0, top: '63%' },
  cityLabel: { position: 'absolute', top: 12, left: 12, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#ffffffee', paddingHorizontal: 10, paddingVertical: 7, borderRadius: 10 },
  cityText: { fontSize: 11, color: '#344054', fontWeight: '700' },
  pin: { position: 'absolute', marginLeft: -17, marginTop: -34, zIndex: 3 },
  fallbackPinBody: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: '#fff', alignItems: 'center', justifyContent: 'center', elevation: 4 },
  webHint: { position: 'absolute', right: 12, bottom: 44, maxWidth: 260, backgroundColor: '#ffffffee', padding: 10, borderRadius: 12, borderWidth: 1, borderColor: '#d7dce2' },
  webHintTitle: { fontSize: 11, fontWeight: '800', color: '#161a20' },
  webHintText: { marginTop: 2, fontSize: 10, lineHeight: 14, color: '#5b6472' },
});

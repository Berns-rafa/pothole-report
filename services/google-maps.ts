import type { StatusReporte } from '@/types/ocorrencia';
import { Platform } from 'react-native';

export type GoogleMapsApiWeb = {
  maps: {
    Map: new (element: HTMLElement, options: Record<string, unknown>) => GoogleMapInstance;
    Marker: new (options: Record<string, unknown>) => GoogleMarkerInstance;
    InfoWindow: new (options?: Record<string, unknown>) => GoogleInfoWindowInstance;
    Geocoder: new () => GoogleGeocoderInstance;
    event: {
      removeListener: (listener: unknown) => void;
    };
  };
};

export type GoogleMapInstance = {
  panTo: (latLng: { lat: number; lng: number }) => void;
  setZoom: (zoom: number) => void;
  getZoom: () => number | undefined;
  getCenter: () => { lat: () => number; lng: () => number } | undefined;
  getBounds: () => {
    getNorthEast: () => { lat: () => number; lng: () => number };
    getSouthWest: () => { lat: () => number; lng: () => number };
  } | undefined;
  addListener: (eventName: string, handler: (event?: { latLng?: { lat: () => number; lng: () => number } | null }) => void) => unknown;
};

export type GoogleMarkerInstance = {
  setMap: (map: GoogleMapInstance | null) => void;
  addListener: (eventName: string, handler: () => void) => unknown;
};

export type GoogleInfoWindowInstance = {
  setContent: (content: string | Node) => void;
  open: (options: { map: GoogleMapInstance; anchor: GoogleMarkerInstance }) => void;
  close: () => void;
};

export type GoogleGeocoderResult = {
  formatted_address?: string;
  geometry?: {
    location?: {
      lat: () => number;
      lng: () => number;
    };
  };
  address_components?: {
    long_name: string;
    short_name: string;
    types: string[];
  }[];
};

export type GoogleGeocoderInstance = {
  geocode: (
    request: { address?: string; location?: { lat: number; lng: number }; region?: string },
    callback: (results: GoogleGeocoderResult[] | null, status: string) => void
  ) => void;
};

declare global {
  interface Window {
    google?: GoogleMapsApiWeb;
    gm_authFailure?: () => void;
  }
}

/** Retorna a chave da Google Maps API para a plataforma atual. */
export function obterChaveGoogleMaps(plataforma: 'android' | 'ios' | 'web' = Platform.OS === 'web' ? 'web' : Platform.OS === 'ios' ? 'ios' : 'android'): string {
  const chaveGeral = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() ?? '';
  if (plataforma === 'android') {
    return process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_ANDROID?.trim() || chaveGeral;
  }
  if (plataforma === 'ios') {
    return process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_IOS?.trim() || chaveGeral;
  }
  return process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_WEB?.trim() || chaveGeral;
}

/** Retorna a cor do marcador conforme o status da ocorrência. */
export function corStatusReporte(status: StatusReporte): string {
  if (status === 'Aberto') return '#dc2626';
  if (status === 'Em execução') return '#eab308';
  return '#16a34a';
}

export type SimboloStatusReporte = 'alert-circle-outline' | 'time-outline' | 'checkmark-circle-outline';

export function simboloStatusReporte(status: StatusReporte): SimboloStatusReporte {
  if (status === 'Aberto') return 'alert-circle-outline';
  if (status === 'Em execução') return 'time-outline';
  return 'checkmark-circle-outline';
}

let promessaScriptWeb: Promise<GoogleMapsApiWeb> | null = null;
let erroAutenticacaoWeb = false;
const ouvintesErroAuth = new Set<() => void>();

/** Registra callback para ser avisado caso o Google Maps rejeite a chave na Web. */
export function aoFalharAutenticacaoWeb(callback: () => void): () => void {
  ouvintesErroAuth.add(callback);
  if (erroAutenticacaoWeb) callback();
  return () => {
    ouvintesErroAuth.delete(callback);
  };
}

/** Carrega a Google Maps JavaScript API sob demanda no navegador. */
export function carregarGoogleMapsWeb(): Promise<GoogleMapsApiWeb> {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('Google Maps JS só está disponível no navegador.'));
  }

  if (window.google?.maps?.Map) {
    return Promise.resolve(window.google);
  }

  const apiKey = obterChaveGoogleMaps('web');
  if (!apiKey) {
    return Promise.reject(new Error('Chave EXPO_PUBLIC_GOOGLE_MAPS_API_KEY não configurada no .env.'));
  }

  if (promessaScriptWeb) {
    return promessaScriptWeb;
  }

  const anteriorAuthFailure = window.gm_authFailure;
  window.gm_authFailure = () => {
    erroAutenticacaoWeb = true;
    ouvintesErroAuth.forEach((fn) => fn());
    if (typeof anteriorAuthFailure === 'function') anteriorAuthFailure();
  };

  promessaScriptWeb = new Promise<GoogleMapsApiWeb>((resolve, reject) => {
    const idScript = 'falaa-buraco-google-maps-js';
    const existente = document.getElementById(idScript) as HTMLScriptElement | null;
    if (existente) {
      existente.addEventListener('load', () => {
        if (window.google?.maps?.Map) resolve(window.google);
        else reject(new Error('Google Maps JS não inicializou corretamente.'));
      });
      existente.addEventListener('error', () => {
        promessaScriptWeb = null;
        reject(new Error('Falha ao carregar o script da Google Maps API.'));
      });
      return;
    }

    const script = document.createElement('script');
    script.id = idScript;
    script.async = true;
    script.defer = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&language=pt-BR&region=BR`;
    script.onload = () => {
      if (window.google?.maps?.Map) {
        resolve(window.google);
      } else {
        promessaScriptWeb = null;
        reject(new Error('Google Maps JS carregou sem expor window.google.maps.'));
      }
    };
    script.onerror = () => {
      promessaScriptWeb = null;
      reject(new Error('Não foi possível baixar a Google Maps JavaScript API.'));
    };
    document.head.appendChild(script);
  });

  return promessaScriptWeb;
}

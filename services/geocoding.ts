import {
  carregarGoogleMapsWeb,
  obterChaveGoogleMaps,
  type GoogleGeocoderResult,
} from '@/services/google-maps';
import * as Location from 'expo-location';
import { Platform } from 'react-native';

export type ResultadoGeocodificacao = {
  latitude: number;
  longitude: number;
  endereco: string;
  bairro: string;
  resumoLocal: string;
};

type GoogleGeocodeRestResponse = {
  status: string;
  results?: {
    formatted_address?: string;
    geometry?: { location?: { lat?: number; lng?: number } };
    address_components?: { long_name: string; short_name: string; types: string[] }[];
  }[];
};

function extrairComponente(
  componentes: { long_name: string; short_name: string; types: string[] }[] | undefined,
  tipos: string[],
  usarShort = false
): string {
  const encontrado = componentes?.find((c) => tipos.some((t) => c.types.includes(t)));
  if (!encontrado) return '';
  return usarShort ? encontrado.short_name : encontrado.long_name;
}

function formatarResultadoGoogle(
  item: Pick<GoogleGeocoderResult, 'formatted_address' | 'address_components'> & {
    latitude: number;
    longitude: number;
  }
): ResultadoGeocodificacao {
  const componentes = item.address_components;
  const rua = extrairComponente(componentes, ['route']);
  const numero = extrairComponente(componentes, ['street_number']);
  const bairro = extrairComponente(componentes, ['sublocality_level_1', 'sublocality', 'neighborhood']);
  const cidade = extrairComponente(componentes, ['administrative_area_level_2', 'locality']);
  const uf = extrairComponente(componentes, ['administrative_area_level_1'], true);

  const enderecoRua = [rua, numero].filter(Boolean).join(', ');
  const endereco = enderecoRua || item.formatted_address || [bairro, cidade, uf].filter(Boolean).join(', ') || 'Endereço não identificado';
  const resumoLocal = [bairro, cidade, uf].filter(Boolean).join(', ') || endereco;

  return {
    latitude: item.latitude,
    longitude: item.longitude,
    endereco,
    bairro,
    resumoLocal,
  };
}

async function geocodificarViaGoogleWeb(params: { address?: string; location?: { lat: number; lng: number } }): Promise<ResultadoGeocodificacao | null> {
  const google = await carregarGoogleMapsWeb();
  return new Promise((resolve, reject) => {
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ ...params, region: 'BR' }, (results, status) => {
      if (status === 'ZERO_RESULTS' || !results?.length) {
        resolve(null);
        return;
      }
      if (status !== 'OK') {
        reject(new Error(`Google Geocoder retornou ${status}.`));
        return;
      }
      const primeiro = results[0];
      const lat = primeiro.geometry?.location?.lat();
      const lng = primeiro.geometry?.location?.lng();
      if (typeof lat !== 'number' || typeof lng !== 'number') {
        resolve(null);
        return;
      }
      resolve(
        formatarResultadoGoogle({
          latitude: lat,
          longitude: lng,
          formatted_address: primeiro.formatted_address,
          address_components: primeiro.address_components,
        })
      );
    });
  });
}

async function geocodificarViaGoogleRest(queryString: string): Promise<ResultadoGeocodificacao | null> {
  const chave = obterChaveGoogleMaps();
  if (!chave) return null;

  const url = `https://maps.googleapis.com/maps/api/geocode/json?${queryString}&region=br&language=pt-BR&key=${encodeURIComponent(chave)}`;
  const resposta = await fetch(url);
  if (!resposta.ok) return null;

  const dados = (await resposta.json()) as GoogleGeocodeRestResponse;
  if (dados.status === 'ZERO_RESULTS' || !dados.results?.length) return null;
  if (dados.status !== 'OK') return null;

  const primeiro = dados.results[0];
  const lat = primeiro.geometry?.location?.lat;
  const lng = primeiro.geometry?.location?.lng;
  if (typeof lat !== 'number' || typeof lng !== 'number') return null;

  return formatarResultadoGoogle({
    latitude: lat,
    longitude: lng,
    formatted_address: primeiro.formatted_address,
    address_components: primeiro.address_components,
  });
}

/** Converte um texto de endereço ou bairro em coordenadas geográficas. */
export async function buscarEnderecoPorTexto(consulta: string): Promise<ResultadoGeocodificacao | null> {
  const texto = consulta.trim();
  if (!texto) return null;

  if (Platform.OS === 'web') {
    if (!obterChaveGoogleMaps('web')) {
      throw new Error('Configure EXPO_PUBLIC_GOOGLE_MAPS_API_KEY no .env para buscar endereços.');
    }
    return geocodificarViaGoogleWeb({ address: texto });
  }

  try {
    const resultados = await Location.geocodeAsync(texto);
    const primeiro = resultados[0];
    if (primeiro) {
      const detalhes = await buscarEnderecoPorCoordenadas(primeiro.latitude, primeiro.longitude);
      return {
        latitude: primeiro.latitude,
        longitude: primeiro.longitude,
        endereco: detalhes?.endereco || texto,
        bairro: detalhes?.bairro || '',
        resumoLocal: detalhes?.resumoLocal || texto,
      };
    }
  } catch {
    // Tenta fallback via Google Geocoding API abaixo caso o geocoder nativo falhe.
  }

  return geocodificarViaGoogleRest(`address=${encodeURIComponent(texto)}`);
}

/** Converte latitude e longitude em endereço e bairro legíveis. */
export async function buscarEnderecoPorCoordenadas(
  latitude: number,
  longitude: number
): Promise<ResultadoGeocodificacao | null> {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;

  if (Platform.OS === 'web') {
    if (!obterChaveGoogleMaps('web')) return null;
    try {
      return await geocodificarViaGoogleWeb({ location: { lat: latitude, lng: longitude } });
    } catch {
      return null;
    }
  }

  try {
    const resultado = await Location.reverseGeocodeAsync({ latitude, longitude });
    const local = resultado[0];
    if (local) {
      const enderecoRua = [local.street, local.streetNumber].filter(Boolean).join(', ');
      const bairro = local.district ?? local.subregion ?? '';
      const resumoLocal = [local.district, local.city, local.region].filter(Boolean).join(', ');
      return {
        latitude,
        longitude,
        endereco: enderecoRua || resumoLocal || 'Endereço não identificado',
        bairro,
        resumoLocal: resumoLocal || enderecoRua || 'Localização atual',
      };
    }
  } catch {
    // Tenta fallback via Google Geocoding API abaixo caso o geocoder nativo falhe.
  }

  try {
    return await geocodificarViaGoogleRest(`latlng=${latitude},${longitude}`);
  } catch {
    return null;
  }
}

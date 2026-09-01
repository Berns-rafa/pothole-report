declare module 'expo-location' {
  export enum Accuracy { Balanced = 3 }
  export function requestForegroundPermissionsAsync(): Promise<{ status: string }>;
  export function getCurrentPositionAsync(options?: any): Promise<{ coords: { latitude: number; longitude: number } }>;
  export function reverseGeocodeAsync(location: { latitude: number; longitude: number }): Promise<Array<{ street?: string | null; streetNumber?: string | null; district?: string | null; city?: string | null; region?: string | null }>>;
}

declare module 'react-native-maps' {
  import * as React from 'react';
  export type Region = { latitude: number; longitude: number; latitudeDelta: number; longitudeDelta: number };
  const MapView: React.ComponentType<any>;
  export const Marker: React.ComponentType<any>;
  export default MapView;
}

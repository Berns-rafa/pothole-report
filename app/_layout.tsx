import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

export default function RootLayout() {
  return (
    <>
      <Stack initialRouteName="index" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="mapa" />
        <Stack.Screen name="criacao_reporte" />
        <Stack.Screen name="detalhe" />
        <Stack.Screen name="perfil" />
        <Stack.Screen name="lista-de-reportes" />
        <Stack.Screen name="prefeitura" />
      </Stack>
      <StatusBar style="dark" />
    </>
  );
}

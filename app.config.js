const fs = require('node:fs');
const path = require('node:path');

/**
 * Configuração dinâmica: adiciona os arquivos nativos do Firebase ao build
 * somente depois que você baixá-los do console e colocá-los na raiz do projeto.
 */
module.exports = ({ config }) => {
  const raiz = __dirname;
  const androidGoogleFile = path.join(raiz, 'google-services.json');
  const iosGoogleFile = path.join(raiz, 'GoogleService-Info.plist');
  const plugins = [...(config.plugins ?? [])];

  const androidMapsApiKey =
    process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_ANDROID ||
    process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
    config.android?.config?.googleMaps?.apiKey;
  const iosMapsApiKey =
    process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_IOS ||
    process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
    config.ios?.config?.googleMapsApiKey;

  const possuiArquivoGoogle = fs.existsSync(androidGoogleFile) || fs.existsSync(iosGoogleFile);
  const pluginGoogleJaIncluido = plugins.some((plugin) => (Array.isArray(plugin) ? plugin[0] : plugin) === '@react-native-google-signin/google-signin');
  if (possuiArquivoGoogle && !pluginGoogleJaIncluido) {
    plugins.push('@react-native-google-signin/google-signin');
  }

  return {
    ...config,
    plugins,
    android: {
      ...config.android,
      ...(fs.existsSync(androidGoogleFile) ? { googleServicesFile: './google-services.json' } : {}),
      ...(androidMapsApiKey
        ? {
            config: {
              ...config.android?.config,
              googleMaps: {
                ...config.android?.config?.googleMaps,
                apiKey: androidMapsApiKey,
              },
            },
          }
        : {}),
    },
    ios: {
      ...config.ios,
      ...(fs.existsSync(iosGoogleFile) ? { googleServicesFile: './GoogleService-Info.plist' } : {}),
      ...(iosMapsApiKey
        ? {
            config: {
              ...config.ios?.config,
              googleMapsApiKey: iosMapsApiKey,
            },
          }
        : {}),
    },
  };
};

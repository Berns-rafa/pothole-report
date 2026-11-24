# Falaa Buraco — Firebase (Desafios 1 e 2)

Projeto Expo Router preparado para gravar reportes no Cloud Firestore e listar os documentos salvos, seguindo os dois PDFs da atividade.

## O que está implementado no código

- Inicialização do Firebase em `firebase-config.ts`, lendo a configuração do app Web pelo `.env`.
- Firebase Authentication: login Google real no navegador via `signInWithPopup` e integração Google nativa preparada para Android/iOS.
- Gravação de reportes na coleção `ocorrencias` com `addDoc` e `serverTimestamp()`.
- Campos gravados: `idNotificante`, `titulo`, `descricao`, `status`, `latitude`, `longitude`, `criadoEm`, `tipo`, `severidade`, `endereco` e `bairro`.
- Captura das coordenadas selecionadas no mapa e conversão para endereço com `Location.reverseGeocodeAsync`.
- Leitura dos 50 reportes mais recentes em ordem decrescente de `criadoEm`.
- Pinos do mapa e painel da Prefeitura alimentados pelos documentos do Firestore.
- Tela `app/lista-de-reportes.tsx`, com título, descrição, situação, data, filtro dos meus reportes e puxar-para-atualizar.
- Recarregamento com `useFocusEffect` quando a tela volta a ficar visível.
- Regras de segurança em `firestore.rules` e índice composto em `firestore.indexes.json`.
- Comentários em português explicando as principais operações para apoiar a explicação da atividade.

## 1. Configurar o Firebase

1. Acesse https://console.firebase.google.com/ e abra o projeto `fala-buraco`.
2. Em **Build → Firestore Database**, crie o banco se ainda não existir.
3. Escolha **Modo de produção** e a região `southamerica-east1` (São Paulo), como pede o Desafio 1.
4. Em **Authentication → Sign-in method**, habilite o provedor **Google**.
5. Em **Authentication → Settings → Authorized domains**, confira se `localhost` e o domínio que você usará no navegador estão autorizados.

## 2. Configuração do app Firebase Web

O `.env` incluído já usa os dados enviados para o app Web do projeto `fala-buraco`:

- `EXPO_PUBLIC_FIREBASE_API_KEY`
- `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `EXPO_PUBLIC_FIREBASE_PROJECT_ID`
- `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `EXPO_PUBLIC_FIREBASE_APP_ID`

O `appId` informado (`1:660244533771:web:6e5f890fef5972662a6d0e`) identifica o app Web, não a conta de uma pessoa. O UID é retornado pelo Firebase Authentication depois que a conta Google autentica.

O Firebase `apiKey` de um app cliente é usado no aplicativo e não funciona como senha administrativa. A segurança dos dados é controlada pelas regras do Firestore. Não coloque chaves privadas nem arquivos de conta de serviço no app.

## 3. Login Google no navegador (web)

No navegador, a tela chama `signInWithPopup(auth, new GoogleAuthProvider())`. Para isso:

1. Habilite o provedor Google em Authentication → Sign-in method.
2. Autorize o domínio usado para abrir o Expo Web.
3. Execute o app com `npx expo start --web` e teste **Entrar com Google**.

## 4. Login Google nativo (Android/iOS)

O login nativo usa `@react-native-google-signin/google-signin`, que exige código nativo. Não funciona no Expo Go; é necessário gerar um development build. Referência: https://docs.expo.dev/guides/google-authentication/.

Para ativar:

1. No Firebase Console → Configurações do projeto → Seus apps, registre um app Android com o package `com.falaaburaco.app` e baixe `google-services.json`.
2. Para iOS, registre o bundle identifier `com.falaaburaco.app` e baixe `GoogleService-Info.plist`.
3. Coloque esses dois arquivos na raiz do projeto. O `app.config.js` detecta os arquivos e os inclui no build. Eles estão no `.gitignore` para não serem publicados acidentalmente.
4. Em Google Cloud Console → APIs e serviços → Credenciais, confira/crie o OAuth Client ID do tipo **Web**. Copie o ID para `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` no `.env`.
5. Para iOS, copie o OAuth Client ID iOS para `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` no `.env`.
6. No Android, adicione ao app Firebase a impressão digital SHA-1 do certificado usado no build. Sem o SHA-1 correto, o Google pode rejeitar a autenticação.
7. Gere um novo build nativo depois de adicionar os arquivos/credenciais.

O Firebase Web config que você enviou não contém os arquivos nativos nem os OAuth Client IDs. Portanto, o login Google nativo fica preparado no código, mas só funcionará depois desses passos. O login Google no navegador não precisa dos IDs nativos.

## 5. Instalar dependências

As dependências do projeto estão declaradas no `package.json`. Na pasta onde está esse arquivo, execute:

```bash
npm install
npx expo install --check
```

Se o Expo indicar dependências incompatíveis, rode:

```bash
npx expo install --fix
```

As bibliotecas principais para esta atividade são `firebase` e `@react-native-async-storage/async-storage`. Para Google nativo, o projeto também declara `@react-native-google-signin/google-signin` e `expo-dev-client`.

## 6. Publicar regras e índice do Firestore

Os arquivos `firestore.rules`, `firestore.indexes.json`, `firebase.json` e `.firebaserc` já estão preparados para o projeto `fala-buraco`.

Para publicar usando Firebase CLI:

```bash
npx firebase-tools login
npx firebase-tools deploy --only firestore
```

O comando publica as regras e o índice definidos no `firebase.json`. Confira no console se a publicação terminou sem erro.

As regras seguem o enunciado: leitura pública e criação por usuário autenticado cujo `idNotificante` seja igual a `request.auth.uid`. Atualização e exclusão permanecem bloqueadas. Como a leitura é pública, não grave dados pessoais sensíveis nos documentos.

## 7. Executar o aplicativo

### Navegador

```bash
npx expo start --web
```

### Android com desenvolvimento nativo

Com Android Studio/SDK instalado:

```bash
npx expo prebuild
npx expo run:android
```

Ou use EAS Build com a conta Expo:

```bash
npx eas-cli login
npx eas-cli init
npx eas-cli build --profile development --platform android
```

Depois de mudar `google-services.json`, `GoogleService-Info.plist`, o package/bundle ID ou as configurações nativas, gere um novo build.

## 8. Testar os desafios

### Desafio 1 — gravar

1. Entre com Google (navegador) ou com o Google nativo já configurado.
2. Permita o acesso à localização.
3. No mapa, toque no botão `+` e preencha título, tipo, severidade, localização e descrição.
4. Toque em **Enviar reporte**.
5. No console, abra **Firestore Database → Dados → ocorrencias** e confira o documento. Deve conter `titulo`, `status: "aberto"`, `latitude`, `longitude`, `idNotificante` e `criadoEm`, além dos campos extras.
6. Tente enviar sem título; o app deve bloquear o envio.

### Desafio 2 — listar

1. Crie pelo menos dois reportes e confirme que estão no Firestore.
2. Volte ao mapa e confira os pinos e suas cores por status.
3. Abra **Perfil → Ver reportes**.
4. Confira título, descrição e situação, do mais novo para o mais antigo.
5. Teste o filtro **Meus reportes**.
6. Puxe a lista para baixo para atualizar.
7. Crie outro reporte, volte ao mapa/lista e confirme que ele aparece sem reiniciar o aplicativo.
8. Sem documentos, a lista exibe exatamente **“Nenhum reporte ainda.”**

## 9. Limites que dependem do console/ambiente

- Não é possível ativar o provedor Google, criar o Firestore, aceitar domínios, registrar SHA-1, nem publicar regras no seu projeto Firebase a partir dos arquivos locais. Esses passos exigem acesso à sua conta Firebase/Google.
- O ambiente que preparou este pacote não conseguiu acessar `registry.npmjs.org` (`EAI_AGAIN`), então não conseguiu concluir `npm install` nem gerar `node_modules`. Faça a instalação no seu computador com os comandos acima.
- O mapa web usa posicionamento proporcional às coordenadas dentro da região exibida; o mapa Android/iOS usa o componente nativo e as coordenadas geográficas reais.
- A atividade não pede upload de fotos para Firebase Storage; o espaço de foto da tela continua apenas visual.
- Leia e adapte os comentários do código com suas próprias palavras antes de entregar, conforme a orientação de avaliação do professor.

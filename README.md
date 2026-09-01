# Falaa Buraco!! — trabalho da faculdade

Aplicativo em React Native + Expo Router para reportar e acompanhar buracos na cidade.

## O que foi implementado
- Novas telas com Expo Router: início, login, mapa, novo reporte, detalhe, perfil e painel da prefeitura.
- Passagem de parâmetros entre telas com `Link`/`router.push` e `useLocalSearchParams`.
- O parâmetro `logado` é enviado como texto (`'true'` ou `'false'`) e lido em todas as telas.
- Indicador **Usuário logado / Usuário não logado** visível no topo de todas as telas.
- Nome e email também são repassados entre as rotas para identificar o usuário.
- Fluxo de login simulado e acesso como visitante.
- Mapa com `react-native-maps`, marcadores de ocorrências e filtros.
- Localização do aparelho e conversão de coordenadas em endereço com `expo-location`.
- Criação de reporte, detalhe da ocorrência, perfil e painel da prefeitura.

## Parâmetros de URL — parte pedida pelo professor

A implementação segue o padrão da documentação do Expo Router sobre URL/search parameters.

Na tela inicial, por exemplo:

```tsx
<Link
  href={{
    pathname: '/mapa',
    params: {
      logado: 'true',
      nome: 'Rafael',
    },
  }}
  asChild
>
  <TouchableOpacity>
    <Text>Entrar</Text>
  </TouchableOpacity>
</Link>
```

Na tela de destino (`mapa.tsx`):

```tsx
const { logado, nome } = useLocalSearchParams<{
  logado?: string;
  nome?: string;
}>();

const estaLogado = logado === 'true';

console.log('Parâmetro logado recebido:', logado);
```

Assim, conceitualmente, uma rota pode ficar parecida com:

```text
/mapa?logado=true&nome=Rafael
```

Como parâmetros de URL são strings, o código converte o valor recebido usando:

```tsx
const estaLogado = logado === 'true';
```

O componente `UserStatus.tsx` também usa `useLocalSearchParams`, por isso o status aparece em todas as telas.

## Como os parâmetros continuam entre as telas

Cada navegação repassa os dados de sessão:

```tsx
router.push({
  pathname: '/perfil',
  params: {
    logado: logado ?? 'false',
    nome: nome ?? 'Visitante',
    email: email ?? '',
  },
});
```

Além do login, o aplicativo passa parâmetros do próprio sistema, por exemplo:
- Mapa → Detalhe: `id`, `endereco`, `origem`.
- Mapa → Novo reporte: `latitude`, `longitude`, `origem`.
- Novo reporte → Detalhe: `id`, `endereco`, `severidade`, `descricao`.
- Perfil → Prefeitura: `tipoUsuario`, `origem`.

## Instalação

Dentro da pasta que contém o `package.json`:

```bash
npm install
npx expo start
```

Para testar mapa/localização, prefira Android ou iOS com Expo Go. Na web existe um fallback informativo.

## Google Maps API

O projeto usa `react-native-maps`. Caso a build própria exija uma chave do Google Maps, crie a chave no Google Cloud e configure-a no projeto. A chave não foi inventada nem incluída no ZIP.

## Roteiro rápido para apresentar ao professor
1. Na tela inicial, mostre o `Link` enviando `logado: 'true'` ou `logado: 'false'`.
2. Abra `mapa.tsx` e mostre `useLocalSearchParams` recebendo o parâmetro.
3. Faça login e mostre **Usuário logado: Rafael** no topo.
4. Entre como visitante e mostre **Usuário não logado**.
5. Navegue entre Mapa, Novo e Perfil e mostre que o parâmetro continua sendo repassado.
6. Abra uma ocorrência no mapa e mostre os parâmetros `id`, `origem` e `endereco` na tela de detalhe.

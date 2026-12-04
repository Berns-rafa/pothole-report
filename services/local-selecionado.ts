export type LocalSelecionado = {
  latitude: number;
  longitude: number;
  endereco: string;
  bairro: string;
};

let localPendente: LocalSelecionado | null = null;

export function guardarLocalSelecionado(local: LocalSelecionado) {
  localPendente = local;
}

export function consumirLocalSelecionado() {
  const local = localPendente;
  localPendente = null;
  return local;
}

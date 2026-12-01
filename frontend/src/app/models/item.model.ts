export interface Item {
  id?: number;
  nome: string;
  descricao: string;
  local: string;
  data: string;
  tipo: 'perdido' | 'encontrado';
  foto?: string;
  aprovado?: number;
  devolvido?: number;
}
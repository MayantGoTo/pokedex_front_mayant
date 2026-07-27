export interface Pokemon {
  id: number;
  nombre: string;
  tipo: string;
  nivel: number;
  fechaCaptura: string;
  entrenadorId: number;
  entrenadorNombre: string;
}

export interface PokemonRequest {
  nombre: string;
  tipo: string;
  nivel: number;
  fechaCaptura: string;
  entrenadorId: number;
}

export interface NivelRequest {
  nivel: number;
}
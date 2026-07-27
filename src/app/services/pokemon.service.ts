import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import { Observable } from 'rxjs';

import {
  NivelRequest,
  Pokemon,
  PokemonRequest
} from '../models/pokemon';

@Injectable({
  providedIn: 'root'
})
export class PokemonService {

  private readonly apiUrl =
    'http://localhost:8080/api/pokemones';

  constructor(private http: HttpClient) {
  }

  listar(): Observable<Pokemon[]> {
    return this.http.get<Pokemon[]>(this.apiUrl);
  }

  registrar(
    pokemon: PokemonRequest
  ): Observable<Pokemon> {
    return this.http.post<Pokemon>(
      this.apiUrl,
      pokemon
    );
  }

  actualizarNivel(
    id: number,
    nivel: number
  ): Observable<Pokemon> {
    const request: NivelRequest = {
      nivel
    };

    return this.http.patch<Pokemon>(
      `${this.apiUrl}/${id}/nivel`,
      request
    );
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }

  filtrarPorTipo(
    tipo: string
  ): Observable<Pokemon[]> {
    const params = new HttpParams()
      .set('tipo', tipo);

    return this.http.get<Pokemon[]>(
      `${this.apiUrl}/filtrar`,
      { params }
    );
  }
}

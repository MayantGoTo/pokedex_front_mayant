import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Entrenador } from '../models/entrenador';

@Injectable({
  providedIn: 'root'
})
export class EntrenadorService {

  private readonly apiUrl = 'http://localhost:8080/api/entrenadores';

  constructor(private http: HttpClient) {
  }

  listar(): Observable<Entrenador[]> {
    return this.http.get<Entrenador[]>(this.apiUrl);
  }
}
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Item } from '../models/item.model';

@Injectable({
  providedIn: 'root'
})
export class ItemService {
  private apiUrl = 'https://achados-perdidos-ifpar.onrender.com/api/itens';
  public baseUrl = 'https://achados-perdidos-ifpar.onrender.com';

  constructor(private http: HttpClient) {}

  cadastrar(formData: FormData): Observable<any> {
    return this.http.post(this.apiUrl, formData);
  }

  listarAprovados(busca: string = '', tipo: string = ''): Observable<Item[]> {
    let params = new HttpParams();
    if (busca) params = params.set('busca', busca);
    if (tipo) params = params.set('tipo', tipo);
    return this.http.get<Item[]>(this.apiUrl, { params });
  }

  listarPendentes(): Observable<Item[]> {
    return this.http.get<Item[]>(`${this.apiUrl}/pendentes`);
  }

  buscarPorId(id: number): Observable<Item> {
    return this.http.get<Item>(`${this.apiUrl}/${id}`);
  }

  editar(id: number, item: Item): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, item);
  }

  aprovar(id: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}/aprovar`, {});
  }

  marcarDevolvido(id: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}/devolver`, {});
  }

  excluir(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
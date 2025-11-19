import { Injectable } from '@angular/core';
import {RequestResponseType} from "../../../types/request-response.type";
import {Observable} from "rxjs";
import {DefaultResponseType} from "../../../types/default-response.type";
import {environment} from "../../../environments/environment";
import {HttpClient} from "@angular/common/http";

@Injectable({
  providedIn: 'root'
})
export class PopupService {

  constructor(private http: HttpClient) { }

  createOrder(params: RequestResponseType): Observable<DefaultResponseType> {
    return this.http.post<DefaultResponseType>(environment.api + 'requests', params);
  }
}

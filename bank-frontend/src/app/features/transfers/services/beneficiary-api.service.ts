import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Beneficiary, BeneficiaryRequest, BeneficiaryResponse } from '../../../core/models/beneficiary.model';
import { Page, MessageResponse } from '../../../core/models';


@Injectable({
    providedIn: 'root'
})
export class BeneficiaryApiService {
    private apiUrl = `${environment.apiUrl}/beneficiaries`;

    constructor(private http: HttpClient) { }

    getBeneficiaries(page: number = 0, size: number = 20): Observable<Page<BeneficiaryResponse>> {
        const params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString())
            .set('sort', 'createdAt,desc');

        return this.http.get<Page<BeneficiaryResponse>>(this.apiUrl, { params });
    }

    addBeneficiary(request: BeneficiaryRequest): Observable<BeneficiaryResponse> {
        return this.http.post<BeneficiaryResponse>(this.apiUrl, request);
    }

    deleteBeneficiary(id: number): Observable<MessageResponse> {
        return this.http.delete<MessageResponse>(`${this.apiUrl}/${id}`);
    }
}

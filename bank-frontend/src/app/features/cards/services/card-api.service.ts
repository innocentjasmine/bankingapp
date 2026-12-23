import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
    Card,
    CardRequestRequest,
    ActivateCardRequest,
    ChangePinRequest,
    SetCardLimitsRequest,
    CardLimitsResponse,
    CardTransactionResponse,
    CardStatementResponse,
    CardDetailsResponse,
    CardStatisticsResponse,
    CardTypesResponse
} from '../../../core/models/card.model';
import { Page, MessageResponse } from '../../../core/models';

@Injectable({
    providedIn: 'root'
})
export class CardApiService {
    private apiUrl = `${environment.apiUrl}/cards`;
    private http = inject(HttpClient);

    // Request new card
    requestCard(request: CardRequestRequest): Observable<Card> {
        return this.http.post<Card>(`${this.apiUrl}/request`, request);
    }

    // Get all cards
    getCards(
        accountId?: number,
        type?: string,
        status?: string,
        page: number = 0,
        size: number = 20
    ): Observable<Page<Card>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString())
            .set('sort', 'createdAt,desc');

        if (accountId) params = params.set('accountId', accountId.toString());
        if (type) params = params.set('type', type);
        if (status) params = params.set('status', status);

        return this.http.get<Page<Card>>(this.apiUrl, { params });
    }

    // Get card by ID
    getCard(id: number): Observable<Card> {
        return this.http.get<Card>(`${this.apiUrl}/${id}`);
    }

    // Activate card
    activateCard(id: number, request: ActivateCardRequest): Observable<MessageResponse> {
        return this.http.post<MessageResponse>(`${this.apiUrl}/${id}/activate`, request);
    }

    // Block card
    blockCard(id: number, reason: string): Observable<MessageResponse> {
        const params = new HttpParams().set('reason', reason);
        return this.http.post<MessageResponse>(`${this.apiUrl}/${id}/block`, {}, { params });
    }

    // Unblock card
    unblockCard(id: number): Observable<MessageResponse> {
        return this.http.post<MessageResponse>(`${this.apiUrl}/${id}/unblock`, {});
    }

    // Report lost
    reportLost(id: number): Observable<MessageResponse> {
        return this.http.post<MessageResponse>(`${this.apiUrl}/${id}/report-lost`, {});
    }

    // Replace card
    replaceCard(id: number, reason: string): Observable<Card> {
        const params = new HttpParams().set('reason', reason);
        return this.http.post<Card>(`${this.apiUrl}/${id}/replace`, {}, { params });
    }

    // Change PIN
    changePin(id: number, request: ChangePinRequest): Observable<MessageResponse> {
        return this.http.post<MessageResponse>(`${this.apiUrl}/${id}/change-pin`, request);
    }

    // Set limits
    setLimits(id: number, request: SetCardLimitsRequest): Observable<CardLimitsResponse> {
        return this.http.put<CardLimitsResponse>(`${this.apiUrl}/${id}/limits`, request);
    }

    // Get limits
    getLimits(id: number): Observable<CardLimitsResponse> {
        return this.http.get<CardLimitsResponse>(`${this.apiUrl}/${id}/limits`);
    }

    // Get transactions
    getTransactions(
        id: number,
        startDate?: string,
        endDate?: string,
        page: number = 0,
        size: number = 20
    ): Observable<Page<CardTransactionResponse>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        if (startDate) params = params.set('startDate', startDate);
        if (endDate) params = params.set('endDate', endDate);

        return this.http.get<Page<CardTransactionResponse>>(`${this.apiUrl}/${id}/transactions`, { params });
    }

    // Get statement
    getStatement(id: number, startDate: string, endDate: string): Observable<CardStatementResponse> {
        const params = new HttpParams()
            .set('startDate', startDate)
            .set('endDate', endDate);
        return this.http.get<CardStatementResponse>(`${this.apiUrl}/${id}/statement`, { params });
    }

    // Get details (masked) - Wait, details should be unmasked or sensitive
    getDetails(id: number): Observable<CardDetailsResponse> {
        return this.http.get<CardDetailsResponse>(`${this.apiUrl}/${id}/details`);
    }

    // Toggle features
    toggleContactless(id: number, enabled: boolean): Observable<MessageResponse> {
        const params = new HttpParams().set('enabled', enabled.toString());
        return this.http.put<MessageResponse>(`${this.apiUrl}/${id}/contactless`, {}, { params });
    }

    toggleOnline(id: number, enabled: boolean): Observable<MessageResponse> {
        const params = new HttpParams().set('enabled', enabled.toString());
        return this.http.put<MessageResponse>(`${this.apiUrl}/${id}/online-transactions`, {}, { params });
    }

    toggleInternational(id: number, enabled: boolean): Observable<MessageResponse> {
        const params = new HttpParams().set('enabled', enabled.toString());
        return this.http.put<MessageResponse>(`${this.apiUrl}/${id}/international`, {}, { params });
    }

    // Statistics
    getStatistics(startDate?: string, endDate?: string): Observable<CardStatisticsResponse> {
        let params = new HttpParams();
        if (startDate) params = params.set('startDate', startDate);
        if (endDate) params = params.set('endDate', endDate);
        return this.http.get<CardStatisticsResponse>(`${this.apiUrl}/statistics`, { params });
    }

    // Types
    getTypes(): Observable<CardTypesResponse> {
        return this.http.get<CardTypesResponse>(`${this.apiUrl}/types`);
    }

    // Cancel
    cancelCard(id: number): Observable<MessageResponse> {
        return this.http.delete<MessageResponse>(`${this.apiUrl}/${id}`);
    }

    // Health check
    health(): Observable<string> {
        return this.http.get<string>(`${this.apiUrl}/health`, { responseType: 'text' as 'json' });
    }
}

import { Account } from './account.model';

export type CardType = 'DEBIT' | 'CREDIT' | 'PREPAID';
export type CardStatus = 'ACTIVE' | 'BLOCKED' | 'INACTIVE' | 'PENDING';

export interface Card {
    id: number;
    accountId: number;
    cardType: CardType;
    maskedCardNumber: string;
    cardholderName: string;
    expiryDate: string;
    status: CardStatus;
    createdAt: string;
}

export interface CardRequestRequest {
    accountId: number;
    cardType: CardType;
}

export interface ActivateCardRequest {
    cvv: string; // 3 digits
    temporaryPin: string; // 4 digits
    newPin: string; // 4 digits
}

export interface ChangePinRequest {
    currentPin: string; // 4 digits
    newPin: string; // 4 digits
    confirmPin: string; // 4 digits
}

export interface SetCardLimitsRequest {
    dailyLimit: number;
    monthlyLimit: number;
    atmLimit: number;
    posLimit: number;
}

export interface CardLimitsResponse {
    dailyLimit: number;
    monthlyLimit: number;
    atmLimit: number;
    posLimit: number;
}

export interface CardTransactionResponse {
    id: number;
    merchantName: string;
    transactionType: string;
    amount: number;
    currency: string;
    status: string;
    createdAt: string;
}

export interface CardStatementResponse {
    last4Digits: string;
    cardType: string;
    startDate: string;
    endDate: string;
    totalSpent: number;
    transactionCount: number;
    currency: string;
}

export interface CardDetailsResponse {
    id: number;
    maskedCardNumber: string;
    cardholderName: string;
    expiryDate: string;
    cardType: string;
    status: string;
    onlineTransactionsEnabled: boolean;
    contactlessEnabled: boolean;
    internationalEnabled: boolean;
}

export interface CardStatisticsResponse {
    totalCards: number;
    activeCards: number;
    blockedCards: number;
    debitCards: number;
    creditCards: number;
}

export interface CardTypesResponse {
    types: string[];
}

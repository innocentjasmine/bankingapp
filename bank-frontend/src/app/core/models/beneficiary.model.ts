export interface Beneficiary {
    id: number;
    name: string;
    accountNumber: string;
    bankName: string;
    nickname?: string;
    createdAt?: string;
}

export interface BeneficiaryRequest {
    name: string;
    accountNumber: string;
    bankName: string;
    nickname?: string;
}

export interface BeneficiaryResponse {
    id: number;
    name: string;
    accountNumber: string;
    bankName: string;
    nickname?: string;
    createdAt: string;
}

package com.bank.bankbackend.transfer.dto;

import java.time.LocalDateTime;

public record BeneficiaryResponse(
        Long id,
        String name,
        String accountNumber,
        String bankName,
        String nickname,
        LocalDateTime createdAt
) {}

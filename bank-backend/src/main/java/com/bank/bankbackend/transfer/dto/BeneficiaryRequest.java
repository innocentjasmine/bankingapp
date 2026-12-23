package com.bank.bankbackend.transfer.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record BeneficiaryRequest(
        @NotBlank(message = "Name is required")
        @Size(max = 100, message = "Name must be less than 100 characters")
        String name,

        @NotBlank(message = "Account number is required")
        @Size(max = 20, message = "Account number must be less than 20 characters")
        String accountNumber,

        @NotBlank(message = "Bank name is required")
        @Size(max = 100, message = "Bank name must be less than 100 characters")
        String bankName,

        @Size(max = 50, message = "Nickname must be less than 50 characters")
        String nickname
) {}

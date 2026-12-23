package com.bank.bankbackend.transfer.controller;

import com.bank.bankbackend.transfer.dto.BeneficiaryRequest;
import com.bank.bankbackend.transfer.dto.BeneficiaryResponse;
import com.bank.bankbackend.transfer.service.BeneficiaryService;
import com.bank.bankbackend.user.dto.MessageResponse;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/beneficiaries")
@PreAuthorize("isAuthenticated()")
public class BeneficiaryController {

    private static final Logger logger = LoggerFactory.getLogger(BeneficiaryController.class);
    private final BeneficiaryService beneficiaryService;

    public BeneficiaryController(BeneficiaryService beneficiaryService) {
        this.beneficiaryService = beneficiaryService;
    }

    /**
     * Get all beneficiaries
     */
    @GetMapping
    public ResponseEntity<Page<BeneficiaryResponse>> getBeneficiaries(
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        try {
            Page<BeneficiaryResponse> beneficiaries = beneficiaryService.getBeneficiaries(pageable);
            return ResponseEntity.ok(beneficiaries);
        } catch (Exception e) {
            logger.error("Error fetching beneficiaries: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Add a new beneficiary
     */
    @PostMapping
    public ResponseEntity<BeneficiaryResponse> addBeneficiary(@Valid @RequestBody BeneficiaryRequest request) {
        try {
            BeneficiaryResponse beneficiary = beneficiaryService.addBeneficiary(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(beneficiary);
        } catch (IllegalArgumentException e) {
            logger.warn("Invalid beneficiary request: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            logger.error("Error adding beneficiary: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Delete a beneficiary
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<MessageResponse> deleteBeneficiary(@PathVariable Long id) {
        try {
            beneficiaryService.deleteBeneficiary(id);
            return ResponseEntity.ok(new MessageResponse("Beneficiary deleted successfully"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new MessageResponse(e.getMessage()));
        } catch (Exception e) {
            logger.error("Error deleting beneficiary {}: {}", id, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}

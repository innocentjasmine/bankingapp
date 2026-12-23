package com.bank.bankbackend.transfer.service;

import com.bank.bankbackend.security.userdetails.UserDetailsImpl;
import com.bank.bankbackend.transfer.dto.BeneficiaryRequest;
import com.bank.bankbackend.transfer.dto.BeneficiaryResponse;
import com.bank.bankbackend.transfer.entity.Beneficiary;
import com.bank.bankbackend.transfer.repository.BeneficiaryRepository;
import com.bank.bankbackend.user.entity.User;
import com.bank.bankbackend.user.entity.UserActivity;
import com.bank.bankbackend.user.repository.UserActivityRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

@Service
public class BeneficiaryService {

    private static final Logger logger = LoggerFactory.getLogger(BeneficiaryService.class);

    private final BeneficiaryRepository beneficiaryRepository;
    private final UserActivityRepository userActivityRepository;

    public BeneficiaryService(BeneficiaryRepository beneficiaryRepository, UserActivityRepository userActivityRepository) {
        this.beneficiaryRepository = beneficiaryRepository;
        this.userActivityRepository = userActivityRepository;
    }

    /**
     * Get current authenticated user
     */
    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new IllegalStateException("User not authenticated");
        }

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        return userDetails.getUser();
    }

    /**
     * Get all beneficiaries for the current user
     */
    public Page<BeneficiaryResponse> getBeneficiaries(Pageable pageable) {
        User user = getCurrentUser();
        logger.info("Fetching beneficiaries for user: {}", user.getUsername());

        Page<Beneficiary> beneficiaries = beneficiaryRepository.findByUserIdOrderByCreatedAtDesc(user.getId(), pageable);
        return beneficiaries.map(this::mapToBeneficiaryResponse);
    }

    /**
     * Add a new beneficiary
     */
    @Transactional
    public BeneficiaryResponse addBeneficiary(@Valid BeneficiaryRequest request) {
        User user = getCurrentUser();
        logger.info("Adding beneficiary for user: {}", user.getUsername());

        // Check if beneficiary already exists
        if (beneficiaryRepository.existsByUserIdAndAccountNumber(user.getId(), request.accountNumber())) {
            throw new IllegalArgumentException("Beneficiary with this account number already exists");
        }

        Beneficiary beneficiary = new Beneficiary(
                user.getId(),
                request.name(),
                request.accountNumber(),
                request.bankName(),
                request.nickname()
        );

        beneficiaryRepository.save(beneficiary);

        // Log activity
        logActivity(user, "BENEFICIARY_ADDED", "Added beneficiary: " + request.name());

        return mapToBeneficiaryResponse(beneficiary);
    }

    /**
     * Delete a beneficiary
     */
    @Transactional
    public void deleteBeneficiary(@NotNull Long id) {
        User user = getCurrentUser();
        logger.info("Deleting beneficiary {} for user: {}", id, user.getUsername());

        Beneficiary beneficiary = beneficiaryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Beneficiary not found"));

        // Verify ownership
        if (!beneficiary.getUserId().equals(user.getId())) {
            throw new IllegalArgumentException("Access denied");
        }

        beneficiaryRepository.delete(beneficiary);

        // Log activity
        logActivity(user, "BENEFICIARY_DELETED", "Deleted beneficiary: " + beneficiary.getName());
    }

    /**
     * Map Beneficiary to BeneficiaryResponse
     */
    private BeneficiaryResponse mapToBeneficiaryResponse(Beneficiary beneficiary) {
        return new BeneficiaryResponse(
                beneficiary.getId(),
                beneficiary.getName(),
                beneficiary.getAccountNumber(),
                beneficiary.getBankName(),
                beneficiary.getNickname(),
                beneficiary.getCreatedAt()
        );
    }

    /**
     * Log user activity
     */
    private void logActivity(User user, String action, String description) {
        try {
            String ipAddress = getClientIpAddress();
            String userAgent = getUserAgent();

            UserActivity activity = new UserActivity(
                    user.getId(), action, description, ipAddress, userAgent
            );

            userActivityRepository.save(activity);
        } catch (Exception e) {
            logger.error("Failed to log activity: {}", e.getMessage());
        }
    }

    private String getClientIpAddress() {
        try {
            ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes != null) {
                HttpServletRequest request = attributes.getRequest();
                String xForwardedFor = request.getHeader("X-Forwarded-For");
                if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
                    return xForwardedFor.split(",")[0].trim();
                }
                return request.getRemoteAddr();
            }
        } catch (Exception e) {
            // Ignore
        }
        return "unknown";
    }

    private String getUserAgent() {
        try {
            ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes != null) {
                return attributes.getRequest().getHeader("User-Agent");
            }
        } catch (Exception e) {
            // Ignore
        }
        return "unknown";
    }
}

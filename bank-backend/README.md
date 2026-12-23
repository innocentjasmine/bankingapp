# Banking Application Backend

![Java](https://img.shields.io/badge/Java-17%2B-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.0.2-green)
![Spring Security](https://img.shields.io/badge/Spring%20Security-7.0.2-blue)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue)
![JWT](https://img.shields.io/badge/JWT-JJWT%200.12.3-orange)
![Maven](https://img.shields.io/badge/Maven%20Wrapper-3.9.12-red)
![License](https://img.shields.io/badge/License-MIT-yellow)

A Spring Boot 4 backend REST API for a **learning/portfolio banking application** covering user management, accounts, transactions, transfers, simulated bill payments, cards, and activity logging.

> **Status Note:** This service is **not production-ready**. External transfers, bill payments, and card issuance are simulated locally without external clearing or payment-provider confirmation. Open P0/P1/P2 findings are tracked in [GitHub Issues](https://github.com/mhnuk2007/bankingapp/issues).

## 📋 Table of Contents

- [Overview](#overview)
- [Capability Status](#capability-status)
- [Architecture](#architecture)
- [Modules](#modules)
- [Security](#security)
- [Database Schema](#database-schema)
- [API Documentation](#api-documentation)
- [Getting Started](#getting-started)
- [Testing](#testing)
- [Technology Stack](#technology-stack-actual-dependencies)
- [Author](#author)

## Overview

The backend is a **feature-packaged Spring MVC monolith** using Java record DTOs, constructor injection, Spring Data JPA, and service-level `@Transactional` boundaries.

Eight REST controllers expose **118 operations on 102 paths** under `/api/v1`. An operation is one HTTP method and path pair. The count includes the three beneficiary operations. `HomeController` and `TestController` have no controller stereotype and are excluded.

## Capability Status

| Module / Feature | Status | Notes |
| :--- | :--- | :--- |
| User auth, JWT, email-OTP MFA, profile, notifications | **Implemented** | Hardening tracked in `#12`, `#13`, `#14`, `#15`. |
| Accounts (`SAVINGS`, `CHECKING`, `BUSINESS`, `STUDENT`, `INVESTMENT`), freeze/unfreeze, close, primary | **Implemented** | Lifecycle & currency fixes tracked in `#9`, `#10`, `#18`. |
| Deposits, withdrawals, internal transfers | **Implemented** | Scale guard, idempotency, and locking tracked in `#4–#8`. |
| External transfers | **Simulated locally** | A matching destination number moves funds between local accounts. For an unmatched number the service attempts a debit with a null destination ID. A local `COMPLETED` status provides no proof of external settlement ([#11](https://github.com/mhnuk2007/bankingapp/issues/11)). |
| Beneficiaries | **Implemented** | List, add and delete. The service checks for duplicates before saving. Database enforcement is tracked in [#66](https://github.com/mhnuk2007/bankingapp/issues/66). |
| Bill, utility and merchant payments | **Simulated locally** | Payments create local records without provider settlement. |
| Scheduled and recurring transfers/payments | **Storage only** | No worker executes due instructions ([#20](https://github.com/mhnuk2007/bankingapp/issues/20)). Scheduled and recurring transfers need an unambiguous destination ([#59](https://github.com/mhnuk2007/bankingapp/issues/59)). |
| Statements & exports | **Partial** | Text/CSV output; PDF rendering not implemented, Excel absent (`#16`, `#23`, `#24`). |
| Disputes & activity logging | **Implemented (basic)** | Separate dispute case entity tracked in `#25`. |
| Cards (request, activate, block, replace, limits, settings) | **Simulated locally** | PIN schema alignment & security fixes tracked in `#21`, `#22`, `#37`. |
| Loans, EMI schedules, credit/overdraft accounts | **Planned** | Not implemented in this revision. |

## Architecture

```text
┌─────────────────────────────────────────┐
│         Presentation Layer              │
│   (Controllers - REST API Endpoints)    │
├─────────────────────────────────────────┤
│          Business Layer                 │
│     (Services - Business Logic)         │
├─────────────────────────────────────────┤
│         Data Access Layer               │
│   (Repositories - Spring Data JPA)      │
├─────────────────────────────────────────┤
│          Database Layer                 │
│            (PostgreSQL 16)              │
└─────────────────────────────────────────┘
```

### Package Structure

```text
com.bank.bankbackend/
├── account/        # Account Management (17 endpoints)
├── card/           # Card Management (21 endpoints)
├── common/         # Shared Exceptions & Converters
├── controller/     # Inactive HomeController (no @RestController)
├── payment/        # Bill, Utility & Merchant Payments (19 endpoints)
├── security/       # Spring Security, JWT, CORS, MFA
├── transaction/    # Deposits, Withdrawals, History & Export (14 endpoints)
├── transfer/       # Transfers (16 operations) and beneficiaries (3 operations)
└── user/           # Auth (10 endpoints) & Profile/Notifications (18 endpoints)
```

## Modules

- **Identity (`AuthController`, `AuthenticationService`)** — 10 endpoints: register, login, verify-otp, refresh, logout, forgot/reset password, verify/resend email, health.
- **Users & Notifications (`UserController`, `UserService`)** — 18 endpoints: profile, password, settings, avatar upload/delete, activities, notifications, MFA setup/verify/disable, health.
- **Accounts (`AccountController`, `AccountService`)** — 17 endpoints: CRUD, balance, balance history, statement/download, summary, primary selection, freeze/unfreeze, types, statistics, health.
- **Transactions (`TransactionController`, `TransactionService`)** — 14 endpoints: list/filter, get, deposit, withdraw, search, receipt, categories, statistics, dispute, export, recent, pending, cancel, health.
- **Transfers (`TransferController`, `TransferService`)** — 16 endpoints: internal, external, scheduled, recurring, list/get/pending, cancel, receipt, verify-account, statistics, limits, health.
- **Beneficiaries** — [BeneficiaryController](src/main/java/com/bank/bankbackend/transfer/controller/BeneficiaryController.java) exposes `GET` and `POST` on `/api/v1/beneficiaries` and `DELETE` on `/api/v1/beneficiaries/{id}`.
- **Payments (`PaymentController`, `PaymentService`)** — 19 endpoints: bills, utilities, merchants, scheduled, recurring, saved billers, cancel, receipt, statistics, categories, health.
- **Cards (`CardController`, `CardService`)** — 21 endpoints: request, list/get, activate, block/unblock, report-lost, replace, change-pin, limits, transactions, statement, details, toggles, delete, statistics, types, health.

## Security

- **Stateless JWT authentication** via `Authorization: Bearer <token>` headers (no cookies; CSRF disabled accordingly).
- **BCrypt password hashing** via `BCryptPasswordEncoder`.
- **Role-based access control:** `CUSTOMER` and `ADMIN` roles (`@EnableMethodSecurity`).
- **MFA:** Email-based 6-digit OTP during login when enabled.
- **CORS:** Configured in `CorsConfig.java` for `http://localhost:4200` and `http://127.0.0.1:4200` (externalization tracked in [#30](https://github.com/mhnuk2007/bankingapp/issues/30)).
- **SQL injection defense:** Spring Data JPA / Criteria API parameterized queries.
- **Known gaps tracked in Issues:** JWT refresh-token enforcement (`#12`), OTP brute-force lockout & persistent MFA state (`#13`), persistent token revocation & refresh rotation (`#14`), cross-customer authorization tests (`#15`), plaintext CVV (`#37`), scheduled transfer ownership check (`#31`).

## Database Schema

Compose mounts [`db/`](../db/) for PostgreSQL initialization. On an empty volume, [`init.sql`](../db/init.sql) creates **14 tables**. With that starting schema, [Hibernate update](src/main/resources/application.properties) adds `beneficiaries`, `password_reset_tokens` and `email_verification_tokens`, bringing the total to **17**. Reusing a volume does not replay the bootstrap script.

The resulting constraints can differ from a schema created by Hibernate alone.

| Column | After SQL bootstrap and Hibernate update | Hibernate alone |
| --- | --- | --- |
| `users.role` | Required. An explicit null bypasses the database default and fails ([#1](https://github.com/mhnuk2007/bankingapp/issues/1)). | Allows the current test fixture to be saved. |
| `transfers.to_account_id` | Required. An unmatched external transfer can fail when it supplies null ([#11](https://github.com/mhnuk2007/bankingapp/issues/11)). | Nullable. |
| `cards.pin` | The bootstrap declares nullable `VARCHAR(10)`. Hibernate widened it to 255 while retaining nullability. | Required `VARCHAR(255)` ([#21](https://github.com/mhnuk2007/bankingapp/issues/21)). |

[`fix-transfer-schema.sql`](fix-transfer-schema.sql) is outside the [Compose mount](../docker-compose.yml). It does not run automatically. Versioned migrations and reconciliation of existing databases are tracked in [#3](https://github.com/mhnuk2007/bankingapp/issues/3).

## API Documentation

- **Swagger UI:** `http://localhost:8080/swagger-ui/index.html`
- **OpenAPI JSON:** `http://localhost:8080/v3/api-docs` (checked-in snapshot at `api-calls/openapi.json`).
- **Compatibility** — The current Spring Boot `4.0.2` and springdoc `2.8.13` pairing is under review in [#28](https://github.com/mhnuk2007/bankingapp/issues/28). Verify the live documentation endpoint before relying on it.
- **Contract differences** — Both [backend](api-calls/openapi.json) and [frontend](../bank-frontend/openapi/openapi.json) snapshots describe `200` responses for 17 creation operations that return `201`. For card activation, the backend snapshot lists `cvv` and `pin`. The [Java request](src/main/java/com/bank/bankbackend/card/dto/ActivateCardRequest.java) and frontend snapshot require `cvv`, `temporaryPin` and `newPin` ([#29](https://github.com/mhnuk2007/bankingapp/issues/29)).

- **Error contract:** Standardizing all controllers onto `GlobalExceptionHandler` / `ProblemDetail` is tracked in [#26](https://github.com/mhnuk2007/bankingapp/issues/26).

## Getting Started

### Prerequisites
- **Java 17+**
- **Maven 3.9+** or the included wrapper (Maven `3.9.12`)
- **PostgreSQL 16**
- **SMTP server** (or MailHog on port `1025`)

### Required Environment Variables
Export these variables in the shell running Maven. See the [Compose template](../.env.example).
- `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`
- `JWT_SECRET`, `JWT_EXPIRATION`, `JWT_REFRESH_EXPIRATION`
- `APP_FRONTEND_URL`
- Optional: `SERVER_PORT` (default `8080`), `SPRING_APPLICATION_NAME`, `LOG_SECURITY_LEVEL`, `LOG_APP_LEVEL`

### Build & Run

Start from the repository root. For PostgreSQL and MailHog on the host, use a JDBC URL with `localhost` and set `SPRING_MAIL_HOST=localhost` to override the Compose hostname `mailhog`.

```bash
cd bank-backend
sh mvnw clean compile
sh mvnw spring-boot:run
```

## Testing

Point `DB_URL` at a **fresh disposable PostgreSQL 16 database** and set the variables above. The tests load application properties and write persistent fixtures. The H2 dependency does not isolate these tests. From the repository root, run

```bash
cd bank-backend
sh mvnw test
```

The context test passed on both schema paths at [c4f4b03](https://github.com/mhnuk2007/bankingapp/tree/c4f4b0319ce98c2faa5496938e000d88935769eb). With the bootstrap table definitions, `ConcurrencyTest` fails while saving the user because its role is null, before any withdrawal runs ([#1](https://github.com/mhnuk2007/bankingapp/issues/1)). With a blank Hibernate-created schema, both tests passed in the recorded run. Report the initialization path with test results. Isolated PostgreSQL tests are tracked in [#2](https://github.com/mhnuk2007/bankingapp/issues/2).

## Technology Stack (Actual Dependencies)

- **Backend:** Spring Boot `4.0.2`, Spring Framework `7.0.3`, Spring MVC, Jakarta Validation
- **Data:** Spring Data JPA `4.0.2`, Hibernate ORM `7.2.1.Final`, PostgreSQL JDBC `42.7.9`, HikariCP `7.0.2`
- **Security:** Spring Security `7.0.2`, JJWT `0.12.3`, BCrypt
- **Mail:** Spring Mail (MailHog in Docker Compose)
- **Docs:** springdoc WebMVC UI `2.8.13` *(see `#28`)*
- **Build & Test:** Maven Wrapper `3.9.12`, JUnit Jupiter `6.0.2`, H2 `2.4.240` (test scope only)
- **Inactive/commented in `pom.xml`:** Redis, Flyway, Actuator.

## 🤝 Contributing

Contributions are welcome! Please check open [GitHub Issues](https://github.com/mhnuk2007/bankingapp/issues) and submit a pull request.

## 📝 License

This project is licensed under the MIT License.

## Author

**Mohan Lal**

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/mhnuk2007/)
[![GitHub](https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white)](https://github.com/mhnuk2007)
[![Portfolio](https://img.shields.io/badge/Portfolio-FF5722?style=for-the-badge&logo=html5&logoColor=white)](https://mhnuk2007.tech/)

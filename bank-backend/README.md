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
- [Technology Stack](#technology-stack)
- [Author](#author)

## 🎯 Overview

The backend is a **feature-packaged Spring MVC monolith** using Java record DTOs, constructor injection, Spring Data JPA, and service-level `@Transactional` boundaries.

At baseline commit `7ac86de`, **7 registered REST controllers** expose **115 active API operations** across `/api/v1/**`. *(An additional `BeneficiaryController` is present in the local working tree if uncommitted.)*

## 📊 Capability Status

| Module / Feature | Status | Notes |
| :--- | :--- | :--- |
| User auth, JWT, email-OTP MFA, profile, notifications | **Implemented** | Hardening tracked in `#12`, `#13`, `#14`, `#15`. |
| Accounts (`SAVINGS`, `CHECKING`, `BUSINESS`, `STUDENT`, `INVESTMENT`), freeze/unfreeze, close, primary | **Implemented** | Lifecycle & currency fixes tracked in `#9`, `#10`, `#18`. |
| Deposits, withdrawals, internal transfers | **Implemented** | Scale guard, idempotency, and locking tracked in `#4–#8`. |
| External transfers & bill/utility/merchant payments | **Simulated locally** | No external bank/provider settlement (`#11`). |
| Scheduled & recurring transfers/payments | **Storage only** | Create/list/cancel only; no execution worker (`#20`). |
| Statements & exports | **Partial** | Text/CSV output; PDF rendering not implemented, Excel absent (`#16`, `#23`, `#24`). |
| Disputes & activity logging | **Implemented (basic)** | Separate dispute case entity tracked in `#25`. |
| Cards (request, activate, block, replace, limits, settings) | **Simulated locally** | PIN schema alignment & security fixes tracked in `#21`, `#22`, `#37`. |
| Loans, EMI schedules, credit/overdraft accounts | **Planned** | Not implemented in this revision. |

## 🏗️ Architecture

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
├── transfer/       # Internal, External & Scheduled Transfers (16 endpoints)
└── user/           # Auth (10 endpoints) & Profile/Notifications (18 endpoints)
```

## 📦 Modules

- **Identity (`AuthController`, `AuthenticationService`)** — 10 endpoints: register, login, verify-otp, refresh, logout, forgot/reset password, verify/resend email, health.
- **Users & Notifications (`UserController`, `UserService`)** — 18 endpoints: profile, password, settings, avatar upload/delete, activities, notifications, MFA setup/verify/disable, health.
- **Accounts (`AccountController`, `AccountService`)** — 17 endpoints: CRUD, balance, balance history, statement/download, summary, primary selection, freeze/unfreeze, types, statistics, health.
- **Transactions (`TransactionController`, `TransactionService`)** — 14 endpoints: list/filter, get, deposit, withdraw, search, receipt, categories, statistics, dispute, export, recent, pending, cancel, health.
- **Transfers (`TransferController`, `TransferService`)** — 16 endpoints: internal, external, scheduled, recurring, list/get/pending, cancel, receipt, verify-account, statistics, limits, health.
- **Payments (`PaymentController`, `PaymentService`)** — 19 endpoints: bills, utilities, merchants, scheduled, recurring, saved billers, cancel, receipt, statistics, categories, health.
- **Cards (`CardController`, `CardService`)** — 21 endpoints: request, list/get, activate, block/unblock, report-lost, replace, change-pin, limits, transactions, statement, details, toggles, delete, statistics, types, health.

## 🔐 Security

- **Stateless JWT authentication** via `Authorization: Bearer <token>` headers (no cookies; CSRF disabled accordingly).
- **BCrypt password hashing** via `BCryptPasswordEncoder`.
- **Role-based access control:** `CUSTOMER` and `ADMIN` roles (`@EnableMethodSecurity`).
- **MFA:** Email-based 6-digit OTP during login when enabled.
- **CORS:** Configured in `CorsConfig.java` for `http://localhost:4200` and `http://127.0.0.1:4200` (externalization tracked in [#30](https://github.com/mhnuk2007/bankingapp/issues/30)).
- **SQL injection defense:** Spring Data JPA / Criteria API parameterized queries.
- **Known gaps tracked in Issues:** JWT refresh-token enforcement (`#12`), OTP brute-force lockout & persistent MFA state (`#13`), persistent token revocation & refresh rotation (`#14`), cross-customer authorization tests (`#15`), plaintext CVV (`#37`), scheduled transfer ownership check (`#31`).

## 🗄️ Database Schema

Bootstrap DDL lives in `db/init.sql` (14 tables), while `spring.jpa.hibernate.ddl-auto=update` creates/alters additional tables at startup (16 total). Migrating to a single versioned Flyway history with `ddl-auto=validate` is tracked in [#3](https://github.com/mhnuk2007/bankingapp/issues/3).

Core tables include:
1. `users`, `user_settings`, `user_activities`, `notifications`
2. `accounts`, `balance_history`
3. `transactions`
4. `transfers`, `recurring_transfers`
5. `payments`, `recurring_payments`, `saved_billers`
6. `cards`, `card_transactions`
7. `password_reset_tokens`, `email_verification_tokens`

## 📚 API Documentation

- **Swagger UI:** `http://localhost:8080/swagger-ui/index.html`
- **OpenAPI JSON:** `http://localhost:8080/v3/api-docs` (checked-in snapshot at `api-calls/openapi.json`).
- **Known issue:** `pom.xml` currently pairs Spring Boot `4.0.2` with `springdoc 2.8.13` (upgrade to `3.0.x` tracked in [#28](https://github.com/mhnuk2007/bankingapp/issues/28)). Static OpenAPI snapshots currently list `200` for 16 endpoints that return `201` (`#29`).
- **Error contract:** Standardizing all controllers onto `GlobalExceptionHandler` / `ProblemDetail` is tracked in [#26](https://github.com/mhnuk2007/bankingapp/issues/26).

## 🚀 Getting Started

### Prerequisites
- **Java 17+**
- **Maven 3.9+** (or included `./mvnw` wrapper — Maven `3.9.12`)
- **PostgreSQL 16**
- **SMTP server** (or MailHog on port `1025`)

### Required Environment Variables
Set these before running (see root `.env.example`):
- `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`
- `JWT_SECRET`, `JWT_EXPIRATION`, `JWT_REFRESH_EXPIRATION`
- `APP_FRONTEND_URL`
- Optional: `SERVER_PORT` (default `8080`), `SPRING_APPLICATION_NAME`, `LOG_SECURITY_LEVEL`, `LOG_APP_LEVEL`

### Build & Run
```bash
cd bank-backend
./mvnw clean compile
./mvnw spring-boot:run
```

## 🧪 Testing

```bash
cd bank-backend
./mvnw test
```

> **Important:** Tests currently load `src/main/resources/application.properties` and **do not auto-isolate on H2**. Running `./mvnw test` requires a PostgreSQL 16 database, `APP_FRONTEND_URL`, and the required DB/JWT environment variables. Replacing this with isolated Testcontainers PostgreSQL tests is tracked in [#2](https://github.com/mhnuk2007/bankingapp/issues/2).

## 🛠️ Technology Stack (Actual Dependencies)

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

## 👨‍💻 Author

**Mohan Lal**

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/mhnuk2007/)
[![GitHub](https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white)](https://github.com/mhnuk2007)
[![Portfolio](https://img.shields.io/badge/Portfolio-FF5722?style=for-the-badge&logo=html5&logoColor=white)](https://mhnuk2007.github.io/)
[![Netlify](https://img.shields.io/badge/Netlify-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](https://mhnuk2007.netlify.app)

# Banking Application

A full-stack banking application built with a **Spring Boot 4.0 / Java 17** backend and an **Angular 21** frontend. It demonstrates core digital banking workflows including JWT authentication with email-OTP MFA, account management, transactions, transfers, simulated bill payments, card management, and activity logging.

> **Status Note:** This repository is a **learning / portfolio project** and is **not production-ready**. External settlement, bill payments, and card issuance are simulated locally, and open P0/P1 issues are tracked in [GitHub Issues](https://github.com/mhnuk2007/bankingapp/issues) (`P0 — Financial and release blockers`, `P1 — Product correctness`, `P2 — Reliability and maintenance`).

## 📂 Project Structure

```text
bankingapp/
├── bank-backend/         # Spring Boot 4.0.2 / Java 17 REST API
├── bank-frontend/        # Angular 21 / Tailwind CSS 4 client
├── db/init.sql           # PostgreSQL bootstrap schema and demo data
├── docker-compose.yml    # Docker Compose (Postgres 16, MailHog, Backend, Frontend)
├── .env.example          # Environment variables template
└── README.md             # Project documentation
```

## 🚀 Technology Stack (Actual Versions)

### Backend (`bank-backend`)
* **Framework:** Spring Boot `4.0.2` / Spring Framework `7.0.3` (Spring MVC, Jakarta Validation)
* **Language:** Java `17` (LTS)
* **Persistence:** Spring Data JPA `4.0.2`, Hibernate ORM `7.2.1.Final`, PostgreSQL `16` (JDBC `42.7.9`), HikariCP `7.0.2`
* **Security:** Spring Security `7.0.2`, JWT (`JJWT 0.12.3`), BCrypt
* **Email:** Spring Mail (MailHog in Docker Compose)
* **API Docs:** springdoc WebMVC UI `2.8.13` *(tracked in [#28](https://github.com/mhnuk2007/bankingapp/issues/28) to align with Boot 4.0.x → `3.0.x`)*
* **Build & Test:** Maven Wrapper `3.9.12` (Docker uses `3.9.4`), JUnit Jupiter `6.0.2`, H2 `2.4.240` (test scope only)

*Note: Redis, Flyway, and Actuator are currently commented out in `bank-backend/pom.xml`. RabbitMQ, MapStruct, Liquibase, and Resilience4j are not active dependencies in this revision.*

### Frontend (`bank-frontend`)
* **Framework:** Angular `^21.0.0` (Standalone Components)
* **State Management:** Angular Signals, RxJS `~7.8.0`
* **Language:** TypeScript `~5.9.2`
* **Styling:** Tailwind CSS `^4.1.12`

## 📊 Capability Matrix

| Capability | Status | Notes |
| :--- | :--- | :--- |
| Registration, login, JWT auth, email-OTP MFA, password reset | **Implemented** | Hardening tracked in `#12`, `#13`, `#14`, `#15` (Bearer-header auth; CSRF disabled). |
| Accounts (`SAVINGS`, `CHECKING`, `BUSINESS`, `STUDENT`, `INVESTMENT`), balance, freeze/unfreeze, close, primary selection | **Implemented** | Lifecycle & currency fixes tracked in `#9`, `#10`, `#18`. |
| Deposits, withdrawals, internal transfers | **Implemented** | Exact decimal guard, idempotency, and lock ordering tracked in `#4–#8`. |
| External transfers & bill/utility/merchant payments | **Simulated locally** | Local DB postings only — no clearing/payment-provider settlement (`#11`). |
| Scheduled & recurring transfers/payments | **Storage only** | Create, list, and cancel endpoints exist; no due-item execution worker yet (`#20`). |
| Statements & transaction exports | **Partial** | DTOs and text/CSV output; real PDF renderer not yet integrated, Excel not implemented (`#16`, `#23`, `#24`). |
| Disputes & activity logging | **Implemented (basic)** | Dedicated dispute table refactor tracked in `#25`. |
| Card management (request, activate, block, replace, limits, settings) | **Simulated locally** | PIN schema alignment & security fixes tracked in `#21`, `#22`, `#37`. |
| Loans, EMI schedules, credit/overdraft accounts | **Planned** | Not present in this revision. |
| Flyway migrations, CI pipeline, Actuator readiness | **Planned** | Tracked in `#3`, `#35`. |

## 🛠️ Getting Started

### Prerequisites
* **Java:** JDK 17+
* **Node.js:** 20+
* **Maven:** 3.9+ (or use `./mvnw` inside `bank-backend`)
* **Database:** PostgreSQL 16 (or Docker Compose)
* **Email testing:** MailHog (included in Docker Compose)

### 🐳 Quick Start (Docker Compose)

1. **Clone the repository:**
   ```bash
   git clone https://github.com/mhnuk2007/bankingapp.git
   cd bankingapp
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Review and adjust `.env` values as needed (never commit real secrets).

3. **Start the services:**
   ```bash
   docker compose up -d --build
   ```

   > **⚠️ Data-loss warning:** Running `docker compose down -v` **permanently deletes** named Docker volumes including all PostgreSQL database data. Use it only to reset a disposable local database after checking logs first (`docker compose logs -f`).

4. **Access the application:**
   * **Frontend:** `http://localhost:4200`
   * **Backend API:** `http://localhost:8080/api/v1`
   * **Swagger UI:** `http://localhost:8080/swagger-ui/index.html` *(see [#28](https://github.com/mhnuk2007/bankingapp/issues/28))*
   * **MailHog (Email Testing):** `http://localhost:8025`

### 💻 Manual Setup

#### 1. Backend (`bank-backend`)
```bash
cd bank-backend
./mvnw clean compile
./mvnw spring-boot:run
```
Ensure PostgreSQL and MailHog (or an SMTP server) are running and required environment variables are set.

#### 2. Frontend (`bank-frontend`)
```bash
cd bank-frontend
npm install
npx ng serve
```
Open `http://localhost:4200/`.

## ⚙️ Configuration

See `.env.example` for all template variables.

| Variable | Description | Notes |
| :--- | :--- | :--- |
| `SERVER_PORT` | Backend HTTP port | Default `8080` |
| `SPRING_APPLICATION_NAME` | Application name | Default `bank-backend` |
| `DB_URL` | PostgreSQL JDBC URL | Required (e.g., `jdbc:postgresql://localhost:5432/bankappdb`) |
| `DB_USERNAME` | Database username | Required |
| `DB_PASSWORD` | Database password | Required |
| `JWT_SECRET` | Base64-encoded HMAC secret | Required |
| `JWT_EXPIRATION` | Access token TTL (ms) | Required |
| `JWT_REFRESH_EXPIRATION` | Refresh token TTL (ms) | Required |
| `APP_FRONTEND_URL` | Frontend URL used in email links | Required |
| `LOG_SECURITY_LEVEL` | Spring Security log level | Default `INFO` |
| `LOG_APP_LEVEL` | Application log level | Default `INFO` |

## 🧪 Testing

The backend currently includes two tests (`BankBackendApplicationTests` and `ConcurrencyTest`). **Tests are not automatically isolated on H2** — they load `application.properties` and require PostgreSQL, `APP_FRONTEND_URL`, and DB/JWT environment variables (reproducible Testcontainers setup is tracked in [#2](https://github.com/mhnuk2007/bankingapp/issues/2)).

```bash
# Backend
cd bank-backend
./mvnw test

# Frontend
cd bank-frontend
npm test
```

## 🔐 Security Notes
* Authentication is **stateless JWT via `Authorization: Bearer` headers** (not cookies), which is why CSRF protection is disabled.
* Password hashing uses **BCrypt**.
* CORS currently allows `http://localhost:4200` and `http://127.0.0.1:4200` (externalization tracked in [#30](https://github.com/mhnuk2007/bankingapp/issues/30)).
* See open security issues (`area: security`) in [GitHub Issues](https://github.com/mhnuk2007/bankingapp/issues) before any real-data deployment.

## 🤝 Contributing
Contributions are welcome! Please check open issues first, fork the repository, and submit a pull request for any bug fix or enhancement.

## 📄 License
This project is open-source and available under the MIT License.

## 👨‍💻 Author

**Mohan Lal**

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/mhnuk2007/)
[![GitHub](https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white)](https://github.com/mhnuk2007)
[![Portfolio](https://img.shields.io/badge/Portfolio-FF5722?style=for-the-badge&logo=html5&logoColor=white)](https://mhnuk2007.github.io/)
[![Netlify](https://img.shields.io/badge/Netlify-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](https://mhnuk2007.netlify.app)

# Banking Application

A full-stack banking application built with a **Spring Boot 4.0 / Java 17** backend and an **Angular 21** frontend. It demonstrates core digital banking workflows including JWT authentication with email-OTP MFA, account management, transactions, transfers, simulated bill payments, card management, and activity logging.

> **Learning project. This application is not production-ready.** Use synthetic data in a disposable environment. Payments, external settlement and card issuance are local simulations. The payment form can submit a different account from the one shown ([#58](https://github.com/mhnuk2007/bankingapp/issues/58)), and scheduled transfers can carry two recipients ([#59](https://github.com/mhnuk2007/bankingapp/issues/59)).

See the [backend guide](bank-backend/README.md) for API and database behavior and the [frontend guide](bank-frontend/README.md) for available screens, build requirements and known limitations.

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

* **Client** — Angular 21 standalone components, NgRx Signals, RxJS and TypeScript 5.9
* **Styling** — Tailwind CSS 4 and component styles
* **Build and tests** — Angular CLI, npm 10.9.3 and Vitest

## 📊 Capability Matrix

| Capability | Status | Notes |
| :--- | :--- | :--- |
| Registration, login, JWT auth, email-OTP MFA, password reset | **Implemented** | Hardening tracked in `#12`, `#13`, `#14`, `#15` (Bearer-header auth; CSRF disabled). |
| Accounts (`SAVINGS`, `CHECKING`, `BUSINESS`, `STUDENT`, `INVESTMENT`), balance, freeze/unfreeze, close, primary selection | **Implemented** | Lifecycle & currency fixes tracked in `#9`, `#10`, `#18`. |
| Deposits and withdrawals | **API only** | No customer forms. The intended channel for each operation is undecided ([#63](https://github.com/mhnuk2007/bankingapp/issues/63)). |
| Internal transfers | **Local posting** | Exact amounts, retries and concurrent writes remain open concerns ([#4](https://github.com/mhnuk2007/bankingapp/issues/4), [#6](https://github.com/mhnuk2007/bankingapp/issues/6), [#7](https://github.com/mhnuk2007/bankingapp/issues/7)). |
| External transfers | **Simulated locally** | A matching number transfers between local accounts. An unmatched number takes a debit-only path that can fail on the bootstrap schema ([#3](https://github.com/mhnuk2007/bankingapp/issues/3), [#11](https://github.com/mhnuk2007/bankingapp/issues/11)). |
| Beneficiaries | **Implemented** | List, add and delete saved recipients. Concurrent duplicate handling is tracked in [#66](https://github.com/mhnuk2007/bankingapp/issues/66). |
| Bill, utility and merchant payments | **Simulated locally** | No payment provider is involved. Account selection and amount validation remain open ([#58](https://github.com/mhnuk2007/bankingapp/issues/58), [#46](https://github.com/mhnuk2007/bankingapp/issues/46)). |
| Scheduled and recurring instructions | **Storage only** | The API stores instructions without executing them ([#20](https://github.com/mhnuk2007/bankingapp/issues/20)). The scheduled payments screen still has placeholder actions ([#51](https://github.com/mhnuk2007/bankingapp/issues/51)). |
| Statements & transaction exports | **Partial** | DTOs and text/CSV output; real PDF renderer not yet integrated, Excel not implemented (`#16`, `#23`, `#24`). |
| Disputes & activity logging | **Implemented (basic)** | Dedicated dispute table refactor tracked in `#25`. |
| Card management | **Simulated locally** | The API supports activation. The client lacks a reachable activation form and has incomplete detail actions ([#21](https://github.com/mhnuk2007/bankingapp/issues/21), [#61](https://github.com/mhnuk2007/bankingapp/issues/61)). |
| Loans, EMI schedules, credit/overdraft accounts | **Planned** | Not present in this revision. |
| Flyway migrations, CI pipeline, Actuator readiness | **Planned** | Tracked in `#3`, `#35`. |

## 🛠️ Getting Started

### Prerequisites

For the container setup, install Docker with Compose. For local development, use JDK 17, the included Maven wrapper, PostgreSQL 16 and MailHog. The [frontend setup](bank-frontend/README.md#getting-started) lists compatible Node.js versions and the current npm dependency conflict ([#60](https://github.com/mhnuk2007/bankingapp/issues/60)).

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
   Set local values before starting. Use `db` as the PostgreSQL host and keep `SERVER_PORT=8080` to match the container port mapping. Keep `.env` private.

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

Run each block from the repository root in a separate terminal. For the local backend, export the [configuration variables](#configuration) in the shell. Maven does not load the Compose `.env` file automatically.

#### 1. Backend

With MailHog running locally and a disposable PostgreSQL database named `bankappdb` created, set these host overrides alongside the other required variables.

```bash
cd bank-backend
export DB_URL=jdbc:postgresql://localhost:5432/bankappdb
export SPRING_MAIL_HOST=localhost
sh mvnw spring-boot:run
```

#### 2. Frontend

The locked install currently fails with a peer dependency conflict ([#60](https://github.com/mhnuk2007/bankingapp/issues/60)). See the [frontend guide](bank-frontend/README.md#getting-started) for details before starting the server.

```bash
cd bank-frontend
npm ci && npm start
```

Open `http://localhost:4200/` once the server starts.

## Configuration

See [`.env.example`](.env.example) for the Compose template. The host overrides above apply when running Spring Boot outside Docker.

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

Run these checks separately from the repository root in a POSIX shell. Backend tests write to the configured PostgreSQL database. Point `DB_URL` at a **disposable test database** first. Frontend tests require a completed dependency installation.

```bash
(cd bank-backend && sh mvnw test)
(cd bank-frontend && npm test -- --watch=false)
```

The [backend test notes](bank-backend/README.md#testing) explain why the bootstrap schema can reject the user fixture ([#1](https://github.com/mhnuk2007/bankingapp/issues/1), [#2](https://github.com/mhnuk2007/bankingapp/issues/2)). The [frontend test notes](bank-frontend/README.md#scripts-and-tests) describe the failing starter assertion ([#57](https://github.com/mhnuk2007/bankingapp/issues/57)).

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
[![Portfolio](https://img.shields.io/badge/Portfolio-FF5722?style=for-the-badge&logo=html5&logoColor=white)](https://mhnuk2007.tech/)

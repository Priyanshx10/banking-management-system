# Banking Management System

Java 21 / Spring Boot REST API portfolio project. The original console application remains in the default package; the REST backend is under `com.priyansh.banking`.

## Technology
- Spring Boot 3.5, Java 21, Spring Web, Validation and Spring Security
- PostgreSQL + Spring Data JPA; H2 for automated tests
- BCrypt password hashing and stateless HTTP Basic authentication
- Customer-scoped account authorization on every account read/write
- BigDecimal money, database transactions and pessimistic row locks for transfers
- Required idempotency keys for deposits, withdrawals and transfers
- Database audit events for account opening and financial operations
- Flyway versioned migrations; Hibernate schema validation in production
- Actuator health endpoint, Docker and GitHub Actions CI
- Per-IP token-bucket API rate limiting (single application instance)

## Registration and authentication
Register with `POST /api/v1/auth/register`:
```json
{"name":"Demo User","email":"demo@example.com","password":"a-long-password-at-least-12"}
```
The password must be at least 12 characters. Passwords are stored as BCrypt hashes. Public registration creates a CUSTOMER role only. Use HTTP Basic credentials (registered email and password) over HTTPS for protected endpoints.

## API
- `POST /api/v1/auth/register` — register a customer
- `POST /api/v1/accounts` — open an account for the authenticated customer
- `GET /api/v1/accounts` — list only the authenticated customer's accounts
- `GET /api/v1/accounts/{number}` — retrieve an owned account
- `POST /api/v1/accounts/{number}/deposits` — deposit; requires `Idempotency-Key`
- `POST /api/v1/accounts/{number}/withdrawals` — withdraw; requires `Idempotency-Key`
- `POST /api/v1/transfers` — transfer between two accounts owned by the same customer; requires `Idempotency-Key`
- `GET /api/v1/accounts/{number}/transactions` — latest 100 transactions for an owned account
- `GET /actuator/health` — health check

Example deposit:
```bash
curl -u demo@example.com:a-long-password-at-least-12 \
  -H 'Content-Type: application/json' -H 'Idempotency-Key: deposit-unique-001' \
  -d '{"amount":"25.50"}' \
  https://YOUR_HOST/api/v1/accounts/ACCOUNT_NUMBER/deposits
```
Use a new idempotency key for each distinct financial operation. Reuse of a key is rejected; the idempotency record and money movement are committed in the same database transaction, preventing a successful operation from being applied twice. A retry with the same key receives a conflict-style client error rather than a cached copy of the original response.

## Local development
Requirements: Java 21, Maven 3.9+, Docker.
```bash
docker compose up --build
```
API base URL: http://localhost:8080/api/v1

## Production configuration
Set `SPRING_PROFILES_ACTIVE=prod`, `DB_URL` (JDBC PostgreSQL URL), `DB_USERNAME`, and `DB_PASSWORD`. The production profile enables Flyway and Hibernate `ddl-auto=validate`. Migrations are in `src/main/resources/db/migration`. Never use sample Compose credentials in a deployed environment.

## Verification
```bash
mvn clean verify
docker build -t banking-management-api .
``
GitHub Actions runs Maven verification for feature-branch pushes and pull requests to main.

## Deployment and security scope
This is a portfolio demonstration, not a regulated or production banking platform. Do not use it for real funds or sensitive financial data. The built-in rate limiter is in-memory/per-instance and should be replaced by a distributed gateway or shared limiter for horizontally scaled deployments. HTTP Basic must only be used behind HTTPS. Configure platform secrets, database backups and monitoring. Review Render's free-tier database lifecycle before using it for a public demo. Have the final code independently security-reviewed before exposing it to untrusted traffic.

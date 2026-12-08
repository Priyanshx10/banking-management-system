# Banking Management System

Java 21 + Spring Boot REST API portfolio project. The original console application remains in the default package; the REST backend is under `com.priyansh.banking`.

## Stack
- Spring Boot 3.5, Java 21, Spring Web, Validation and Spring Security
- Spring Data JPA + PostgreSQL; H2 for tests
- BCrypt password hashing; stateless HTTP Basic authentication for this portfolio API
- Flyway SQL migration for the production profile; Hibernate schema validation in production
- BigDecimal monetary values, database-generated IDs and pessimistic row locks for transfers
- Docker, Render Blueprint and GitHub Actions

## Implemented API
- Register a customer: `POST /api/v1/auth/register`
- Create customers and accounts
- List and retrieve accounts
- Deposit, withdraw and transfer
- Read the latest 100 transactions per account
- Actuator health endpoint: `GET /actuator/health`

Registration JSON:
```json
{"name":"Demo User","email":"demo@example.com","password":"a-long-password-at-least-12"}
```
After registration, send HTTP Basic credentials (email and password) with protected API requests. Passwords are stored as BCrypt hashes. Public registration assigns only the CUSTOMER role.

## Run locally
Requirements: Java 21, Maven 3.9+, Docker.
```bash
docker compose up --build
```
API base URL: http://localhost:8080/api/v1

## Production profile
Set `SPRING_PROFILES_ACTIVE=prod`, `DB_URL` (JDBC PostgreSQL URL), `DB_USERNAME`, and `DB_PASSWORD`. The production profile enables Flyway and sets Hibernate to validate the schema. The first migration is in `src/main/resources/db/migration`. Never use sample Compose credentials in a deployed environment.

## Tests
```bash
mvn clean verify
```
GitHub Actions runs Maven verification for feature-branch pushes and pull requests to main.

## Important security and deployment limitations
This is a learning/portfolio demonstration, not a production banking system and must not handle real money or sensitive financial data. Before exposing it publicly, complete and test:
- Customer-to-account ownership enforcement on every read/write endpoint (currently authenticated users can still reach account operations across customers).
- JWT or another carefully managed production authentication mechanism, plus login/token lifecycle if JWT is selected. Current implementation uses HTTP Basic over TLS.
- Idempotency keys for deposit, withdrawal and transfer requests.
- Separate immutable audit events, administrative role workflows, rate limiting and abuse controls.
- PostgreSQL-backed integration/concurrency/rollback tests, backup/restore verification, secret rotation, monitoring and a security review.
- Review the Render free database lifecycle and availability limits before using it for a public demo.

Do not merge this feature branch into main or describe the app as production-grade until these gaps are closed and CI passes on the final commit.

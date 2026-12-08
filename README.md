# Banking Management System

Java 21 + Spring Boot REST API portfolio project. The original console application remains in the default package; the new REST backend is under `com.priyansh.banking`.

## Stack
- Spring Boot 3.5, Java 21, Spring Web and Bean Validation
- Spring Data JPA + PostgreSQL
- BigDecimal money representation and database-generated primary keys
- Atomic transfers using database transactions and pessimistic row locks
- JUnit 5 / Spring Boot integration tests with H2
- Docker Compose and GitHub Actions CI

## Features
- Create customers and savings/current accounts
- List and retrieve accounts
- Deposit and withdraw with validation
- Atomic account-to-account transfers
- Persist transaction history (latest 100 per account)
- Consistent API error responses

## Run locally
Requirements: Java 21, Maven 3.9+, Docker.
```bash
docker compose up --build
```
API base URL: http://localhost:8080/api/v1

Or start PostgreSQL separately and run `mvn spring-boot:run`. Configure `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` for your environment. Compose credentials are development-only.

## API
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/customers` | Create customer |
| POST | `/accounts` | Open account |
| GET | `/accounts` | List accounts |
| GET | `/accounts/{number}` | Account details |
| POST | `/accounts/{number}/deposits` | Deposit |
| POST | `/accounts/{number}/withdrawals` | Withdraw |
| POST | `/transfers` | Transfer |
| GET | `/accounts/{number}/transactions` | Latest 100 transactions |

## Example
```bash
curl -X POST http://localhost:8080/api/v1/customers -H 'Content-Type: application/json' -d '{"name":"Priyansh Yadav","email":"priyansh@example.com"}'
```

## Tests
```bash
mvn clean verify
```
CI runs this command on feature branch pushes and pull requests.

## Production-readiness gaps
This is a learning/portfolio backend, not a production banking system. Before public deployment, add authentication/authorization and customer ownership checks, idempotency keys, audit controls, rate limiting, secrets management, Flyway migrations, observability, backups, TLS, and a security review. Do not use the sample Compose credentials in a deployed environment.

package com.priyansh.banking.api;
import com.priyansh.banking.domain.*; import jakarta.validation.constraints.*; import java.math.BigDecimal; import java.time.Instant;
public final class BankingDtos { private BankingDtos(){}
 public record CreateCustomerRequest(@NotBlank @Size(max=120) String name,@NotBlank @Email @Size(max=180) String email){}
 public record CustomerResponse(Long id,String name,String email,Instant createdAt){public static CustomerResponse from(Customer c){return new CustomerResponse(c.getId(),c.getName(),c.getEmail(),c.getCreatedAt());}}
 public record CreateAccountRequest(@NotNull Long customerId,@NotNull AccountType type,@NotNull @DecimalMin("0.00") @Digits(integer=17,fraction=2) BigDecimal openingBalance){}
 public record AccountResponse(String accountNumber,Long customerId,String customerName,AccountType type,BigDecimal balance,boolean active){public static AccountResponse from(BankAccount a){return new AccountResponse(a.getAccountNumber(),a.getCustomer().getId(),a.getCustomer().getName(),a.getType(),a.getBalance(),a.isActive());}}
 public record MoneyRequest(@NotNull @DecimalMin("0.01") @Digits(integer=17,fraction=2) BigDecimal amount){}
 public record TransferRequest(@NotBlank String fromAccount,@NotBlank String toAccount,@NotNull @DecimalMin("0.01") @Digits(integer=17,fraction=2) BigDecimal amount){}
 public record TransactionResponse(Long id,String accountNumber,TransactionType type,BigDecimal amount,String relatedAccountNumber,String description,Instant createdAt){public static TransactionResponse from(BankTransaction t){return new TransactionResponse(t.getId(),t.getAccountNumber(),t.getType(),t.getAmount(),t.getRelatedAccountNumber(),t.getDescription(),t.getCreatedAt());}}
 public record ErrorResponse(Instant timestamp,int status,String error,String message,String path){}
}
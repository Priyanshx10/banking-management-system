package com.priyansh.banking.api;
import com.priyansh.banking.api.BankingDtos.*; import com.priyansh.banking.service.BankingService; import jakarta.validation.Valid; import org.springframework.http.*; import org.springframework.web.bind.annotation.*; import java.util.List;
@RestController @RequestMapping("/api/v1") public class BankingController {
 private final BankingService service; public BankingController(BankingService s){service=s;}
 @PostMapping("/customers") public ResponseEntity<CustomerResponse> createCustomer(@Valid @RequestBody CreateCustomerRequest r){return ResponseEntity.status(HttpStatus.CREATED).body(service.createCustomer(r));}
 @PostMapping("/accounts") public ResponseEntity<AccountResponse> createAccount(@Valid @RequestBody CreateAccountRequest r){return ResponseEntity.status(HttpStatus.CREATED).body(service.createAccount(r));}
 @GetMapping("/accounts") public List<AccountResponse> accounts(){return service.listAccounts();}
 @GetMapping("/accounts/{number}") public AccountResponse account(@PathVariable String number){return service.getAccount(number);}
 @PostMapping("/accounts/{number}/deposits") public AccountResponse deposit(@PathVariable String number,@Valid @RequestBody MoneyRequest r){return service.deposit(number,r.amount());}
 @PostMapping("/accounts/{number}/withdrawals") public AccountResponse withdraw(@PathVariable String number,@Valid @RequestBody MoneyRequest r){return service.withdraw(number,r.amount());}
 @PostMapping("/transfers") public ResponseEntity<Void> transfer(@Valid @RequestBody TransferRequest r){service.transfer(r);return ResponseEntity.noContent().build();}
 @GetMapping("/accounts/{number}/transactions") public List<TransactionResponse> history(@PathVariable String number){return service.history(number);}
}
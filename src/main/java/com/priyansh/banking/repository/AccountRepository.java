package com.priyansh.banking.repository;
import com.priyansh.banking.domain.BankAccount; import jakarta.persistence.LockModeType; import org.springframework.data.jpa.repository.*; import org.springframework.data.repository.query.Param; import java.util.*;
public interface AccountRepository extends JpaRepository<BankAccount,Long>{
 Optional<BankAccount> findByAccountNumber(String accountNumber);
 Optional<BankAccount> findByAccountNumberAndCustomerEmailIgnoreCase(String accountNumber,String email);
 List<BankAccount> findAllByCustomerEmailIgnoreCase(String email);
 @Lock(LockModeType.PESSIMISTIC_WRITE) @Query("select a from BankAccount a where a.accountNumber=:number and lower(a.customer.email)=lower(:email)") Optional<BankAccount> findOwnedByAccountNumberForUpdate(@Param("number") String number,@Param("email") String email);
}
package com.priyansh.banking.repository;
import com.priyansh.banking.domain.BankAccount; import jakarta.persistence.LockModeType; import org.springframework.data.jpa.repository.*; import org.springframework.data.repository.query.Param; import java.util.*;
public interface AccountRepository extends JpaRepository<BankAccount,Long>{
 Optional<BankAccount> findByAccountNumber(String accountNumber);
 @Lock(LockModeType.PESSIMISTIC_WRITE) @Query("select a from BankAccount a where a.accountNumber=:number") Optional<BankAccount> findByAccountNumberForUpdate(@Param("number") String number);
}
package com.priyansh.banking.repository;
import com.priyansh.banking.domain.BankTransaction; import org.springframework.data.jpa.repository.JpaRepository; import java.util.List;
public interface TransactionRepository extends JpaRepository<BankTransaction,Long>{List<BankTransaction> findTop100ByAccountAccountNumberOrderByCreatedAtDesc(String accountNumber);}
package com.priyansh.banking.repository;
import com.priyansh.banking.domain.Customer; import org.springframework.data.jpa.repository.JpaRepository; import java.util.Optional;
public interface CustomerRepository extends JpaRepository<Customer,Long>{boolean existsByEmailIgnoreCase(String email); Optional<Customer> findByEmailIgnoreCase(String email);}
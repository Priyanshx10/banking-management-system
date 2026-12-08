package com.priyansh.banking.repository;
import com.priyansh.banking.domain.IdempotencyRecord; import org.springframework.data.jpa.repository.JpaRepository;
public interface IdempotencyRepository extends JpaRepository<IdempotencyRecord,Long>{boolean existsByUserEmailAndKey(String email,String key);}
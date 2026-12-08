package com.priyansh.banking.repository;
import com.priyansh.banking.domain.AuditEvent; import org.springframework.data.jpa.repository.JpaRepository;
public interface AuditEventRepository extends JpaRepository<AuditEvent,Long>{}
package com.priyansh.banking.domain;
import jakarta.persistence.*; import java.time.Instant;
@Entity @Table(name="audit_events",indexes=@Index(name="idx_audit_created_at",columnList="created_at"))
public class AuditEvent {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false,length=180) private String actorEmail;
 @Column(nullable=false,length=40) private String action;
 @Column(length=24) private String accountNumber;
 @Column(length=100) private String reference;
 @Column(nullable=false,updatable=false) private Instant createdAt=Instant.now();
 protected AuditEvent(){}
 public AuditEvent(String actor,String action,String account,String reference){this.actorEmail=actor;this.action=action;this.accountNumber=account;this.reference=reference;}
}
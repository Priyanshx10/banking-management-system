package com.priyansh.banking.domain;
import jakarta.persistence.*; import java.time.Instant;
@Entity @Table(name="idempotency_records",uniqueConstraints=@UniqueConstraint(name="uk_idempotency_user_key",columnNames={"user_email","idempotency_key"}))
public class IdempotencyRecord {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(name="user_email",nullable=false,length=180) private String userEmail;
 @Column(name="idempotency_key",nullable=false,length=100) private String key;
 @Column(name="request_hash",nullable=false,length=64) private String requestHash;
 @Column(nullable=false,length=30) private String operation;
 @Column(nullable=false,updatable=false) private Instant createdAt=Instant.now();
 protected IdempotencyRecord(){}
 public IdempotencyRecord(String email,String key,String hash,String operation){this.userEmail=email;this.key=key;this.requestHash=hash;this.operation=operation;}
}
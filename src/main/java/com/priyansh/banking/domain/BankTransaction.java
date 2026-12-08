package com.priyansh.banking.domain;
import jakarta.persistence.*; import java.math.BigDecimal; import java.time.Instant;
@Entity @Table(name="bank_transactions",indexes=@Index(name="idx_tx_account_time",columnList="account_id,created_at"))
public class BankTransaction {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="account_id",nullable=false) private BankAccount account;
 @Enumerated(EnumType.STRING) @Column(nullable=false,length=24) private TransactionType type;
 @Column(nullable=false,precision=19,scale=2) private BigDecimal amount;
 @Column(length=24) private String relatedAccountNumber;
 @Column(nullable=false,length=160) private String description;
 @Column(nullable=false,updatable=false) private Instant createdAt=Instant.now();
 protected BankTransaction(){}
 public BankTransaction(BankAccount account,TransactionType type,BigDecimal amount,String related,String description){this.account=account;this.type=type;this.amount=amount;this.relatedAccountNumber=related;this.description=description;}
 public Long getId(){return id;} public String getAccountNumber(){return account.getAccountNumber();} public TransactionType getType(){return type;} public BigDecimal getAmount(){return amount;} public String getRelatedAccountNumber(){return relatedAccountNumber;} public String getDescription(){return description;} public Instant getCreatedAt(){return createdAt;}
}
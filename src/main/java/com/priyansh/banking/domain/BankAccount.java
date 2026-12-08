package com.priyansh.banking.domain;
import jakarta.persistence.*; import java.math.BigDecimal; import java.time.Instant;
@Entity @Table(name="bank_accounts",indexes=@Index(name="idx_account_customer",columnList="customer_id"))
public class BankAccount {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false,unique=true,updatable=false,length=24) private String accountNumber;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="customer_id",nullable=false) private Customer customer;
 @Enumerated(EnumType.STRING) @Column(nullable=false,length=16) private AccountType type;
 @Column(nullable=false,precision=19,scale=2) private BigDecimal balance;
 @Column(nullable=false) private boolean active=true; @Version private long version;
 @Column(nullable=false,updatable=false) private Instant createdAt=Instant.now();
 protected BankAccount(){}
 public BankAccount(String number,Customer customer,AccountType type,BigDecimal balance){this.accountNumber=number;this.customer=customer;this.type=type;this.balance=balance;}
 public Long getId(){return id;} public String getAccountNumber(){return accountNumber;} public Customer getCustomer(){return customer;} public AccountType getType(){return type;} public BigDecimal getBalance(){return balance;} public boolean isActive(){return active;} public long getVersion(){return version;} public Instant getCreatedAt(){return createdAt;}
 public void credit(BigDecimal amount){balance=balance.add(amount);} public void debit(BigDecimal amount){if(balance.compareTo(amount)<0)throw new IllegalArgumentException("Insufficient balance");balance=balance.subtract(amount);}
}
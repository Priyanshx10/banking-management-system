package com.priyansh.banking.service;

import com.priyansh.banking.api.BankingDtos.*;
import com.priyansh.banking.domain.*;
import com.priyansh.banking.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;

@Service
public class BankingService {
 private final CustomerRepository customers; private final AccountRepository accounts;
 private final TransactionRepository transactions; private final AppUserRepository users;
 private final IdempotencyRepository idempotency; private final AuditEventRepository audit;
 public BankingService(CustomerRepository c,AccountRepository a,TransactionRepository t,AppUserRepository u,IdempotencyRepository i,AuditEventRepository audit){
  customers=c;accounts=a;transactions=t;users=u;idempotency=i;this.audit=audit;
 }
 @Transactional public AccountResponse createAccount(String email,CreateAccountRequest r){
  Customer c=customers.findByEmailIgnoreCase(email).orElseThrow(()->new NoSuchElementException("Customer profile not found"));
  BigDecimal opening=money(r.openingBalance()); String number=newAccountNumber();
  BankAccount a=accounts.save(new BankAccount(number,c,r.type(),opening));
  if(opening.signum()>0) transactions.save(new BankTransaction(a,TransactionType.OPENING_DEPOSIT,opening,null,"Opening deposit"));
  audit.save(new AuditEvent(email,"ACCOUNT_OPENED",number,""));
  return AccountResponse.from(a);
 }
 @Transactional(readOnly=true) public AccountResponse getAccount(String email,String n){return AccountResponse.from(owned(n,email));}
 @Transactional(readOnly=true) public List<AccountResponse> listAccounts(String email){return accounts.findAllByCustomerEmailIgnoreCase(email).stream().map(AccountResponse::from).toList();}
 @Transactional public AccountResponse deposit(String email,String n,BigDecimal amount,String key){
  BigDecimal v=positive(amount); claim(email,key,"DEPOSIT",n+"|"+v);
  BankAccount a=locked(n,email); active(a); a.credit(v);
  transactions.save(new BankTransaction(a,TransactionType.DEPOSIT,v,null,"Cash deposit"));
  audit.save(new AuditEvent(email,"DEPOSIT",n,key)); return AccountResponse.from(a);
 }
 @Transactional public AccountResponse withdraw(String email,String n,BigDecimal amount,String key){
  BigDecimal v=positive(amount); claim(email,key,"WITHDRAWAL",n+"|"+v);
  BankAccount a=locked(n,email); active(a); a.debit(v);
  transactions.save(new BankTransaction(a,TransactionType.WITHDRAWAL,v,null,"Cash withdrawal"));
  audit.save(new AuditEvent(email,"WITHDRAWAL",n,key)); return AccountResponse.from(a);
 }
 @Transactional public void transfer(String email,TransferRequest r,String key){
  if(r.fromAccount().equals(r.toAccount()))throw new IllegalArgumentException("Source and destination accounts must differ");
  BigDecimal v=positive(r.amount()); claim(email,key,"TRANSFER",r.fromAccount()+"|"+r.toAccount()+"|"+v);
  String first=r.fromAccount().compareTo(r.toAccount())<0?r.fromAccount():r.toAccount();
  String second=first.equals(r.fromAccount())?r.toAccount():r.fromAccount();
  BankAccount a=locked(first,email),b=locked(second,email);
  BankAccount from=a.getAccountNumber().equals(r.fromAccount())?a:b,to=a.getAccountNumber().equals(r.toAccount())?a:b;
  active(from);active(to);from.debit(v);to.credit(v);
  transactions.save(new BankTransaction(from,TransactionType.TRANSFER_OUT,v,to.getAccountNumber(),"Transfer to "+to.getAccountNumber()));
  transactions.save(new BankTransaction(to,TransactionType.TRANSFER_IN,v,from.getAccountNumber(),"Transfer from "+from.getAccountNumber()));
  audit.save(new AuditEvent(email,"TRANSFER",from.getAccountNumber(),to.getAccountNumber()+"|"+key));
 }
 @Transactional(readOnly=true) public List<TransactionResponse> history(String email,String n){
  owned(n,email); return transactions.findTop100ByAccountAccountNumberOrderByCreatedAtDesc(n).stream().map(TransactionResponse::from).toList();
 }
 private BankAccount owned(String n,String email){return accounts.findByAccountNumberAndCustomerEmailIgnoreCase(n,email).orElseThrow(()->new NoSuchElementException("Account not found"));}
 private BankAccount locked(String n,String email){return accounts.findOwnedByAccountNumberForUpdate(n,email).orElseThrow(()->new NoSuchElementException("Account not found"));}
 private void claim(String email,String key,String operation,String payload){
  if(key==null||key.isBlank()||key.length()>100)throw new IllegalArgumentException("A valid Idempotency-Key header (1-100 characters) is required");
  if(idempotency.existsByUserEmailAndKey(email,key))throw new IllegalStateException("Idempotency key has already been used. Generate a new key for a new operation.");
  idempotency.save(new IdempotencyRecord(email,key,sha256(operation+"|"+payload),operation));
 }
 private String sha256(String value){try{byte[] bytes=MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8));return HexFormat.of().formatHex(bytes);}catch(Exception e){throw new IllegalStateException("Unable to fingerprint request",e);}}
 private String newAccountNumber(){return "10"+UUID.randomUUID().toString().replace("-","").substring(0,10).toUpperCase(Locale.ROOT);}
 private void active(BankAccount a){if(!a.isActive())throw new IllegalStateException("Account is inactive");}
 private BigDecimal positive(BigDecimal a){BigDecimal v=money(a);if(v.signum()<=0)throw new IllegalArgumentException("Amount must be greater than zero");return v;}
 private BigDecimal money(BigDecimal a){if(a==null)throw new IllegalArgumentException("Amount is required");if(a.scale()>2)throw new IllegalArgumentException("Amounts support at most two decimal places");if(a.signum()<0)throw new IllegalArgumentException("Amount cannot be negative");return a.setScale(2);}
}
package com.priyansh.banking;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.priyansh.banking.domain.Customer;
import com.priyansh.banking.repository.CustomerRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import java.util.UUID;\nimport java.util.Map;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest @AutoConfigureMockMvc
class BankingApiIntegrationTest {
 @Autowired MockMvc mvc;
 @Autowired ObjectMapper mapper;
 @Autowired CustomerRepository customers;
 String email;

 @BeforeEach void setup() {
  email="customer-"+UUID.randomUUID()+"@example.com";
  customers.save(new Customer("Test Customer",email));
 }

 private String account(String opening) throws Exception {
  String body=mvc.perform(post("/api/v1/accounts").with(user(email).roles("CUSTOMER"))
   .contentType(MediaType.APPLICATION_JSON)
   .content(mapper.writeValueAsString(Map.of("type","SAVINGS","openingBalance",opening))))
   .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
  return mapper.readTree(body).get("accountNumber").asText();
 }

 @Test void createsAccountAndDeposits() throws Exception {
  String number=account("100.00");
  mvc.perform(post("/api/v1/accounts/"+number+"/deposits").with(user(email).roles("CUSTOMER"))
   .header("Idempotency-Key","deposit-"+UUID.randomUUID()).contentType(MediaType.APPLICATION_JSON)
   .content(mapper.writeValueAsString(Map.of("amount","25.50"))))
   .andExpect(status().isOk()).andExpect(jsonPath("$.balance").value(125.50));
 }

 @Test void rejectsUnauthenticatedRequests() throws Exception {
  mvc.perform(get("/api/v1/accounts")).andExpect(status().isUnauthorized());
 }

 @Test void preventsCrossCustomerAccountAccess() throws Exception {
  String number=account("50.00");
  mvc.perform(get("/api/v1/accounts/"+number).with(user("attacker@example.com").roles("CUSTOMER")))
   .andExpect(status().isNotFound());
 }

 @Test void duplicateIdempotencyKeyDoesNotApplyDepositTwice() throws Exception {
  String number=account("100.00"); String key="same-key-"+UUID.randomUUID();
  for(int i=0;i<2;i++) {
   var request=post("/api/v1/accounts/"+number+"/deposits").with(user(email).roles("CUSTOMER"))
    .header("Idempotency-Key",key).contentType(MediaType.APPLICATION_JSON)
    .content(mapper.writeValueAsString(Map.of("amount","10.00")));
   if(i==0) mvc.perform(request).andExpect(status().isOk());
   else mvc.perform(request).andExpect(status().isBadRequest());
  }
  mvc.perform(get("/api/v1/accounts/"+number).with(user(email).roles("CUSTOMER")))
   .andExpect(status().isOk()).andExpect(jsonPath("$.balance").value(110.00));
 }

 @Test void insufficientFundsDoesNotCreateWithdrawal() throws Exception {
  String number=account("10.00");
  mvc.perform(post("/api/v1/accounts/"+number+"/withdrawals").with(user(email).roles("CUSTOMER"))
   .header("Idempotency-Key","withdraw-"+UUID.randomUUID()).contentType(MediaType.APPLICATION_JSON)
   .content(mapper.writeValueAsString(Map.of("amount","20.00"))))
   .andExpect(status().isBadRequest());
  mvc.perform(get("/api/v1/accounts/"+number).with(user(email).roles("CUSTOMER")))
   .andExpect(status().isOk()).andExpect(jsonPath("$.balance").value(10.00));
 }

 @Test void transferMovesMoneyBetweenOwnedAccounts() throws Exception {
  String from=account("100.00"),to=account("5.00");
  mvc.perform(post("/api/v1/transfers").with(user(email).roles("CUSTOMER"))
   .header("Idempotency-Key","transfer-"+UUID.randomUUID()).contentType(MediaType.APPLICATION_JSON)
   .content(mapper.writeValueAsString(Map.of("fromAccount",from,"toAccount",to,"amount","30.00"))))
   .andExpect(status().isNoContent());
  mvc.perform(get("/api/v1/accounts/"+from).with(user(email).roles("CUSTOMER")))
   .andExpect(jsonPath("$.balance").value(70.00));
  mvc.perform(get("/api/v1/accounts/"+to).with(user(email).roles("CUSTOMER")))
   .andExpect(jsonPath("$.balance").value(35.00));
 }

 @Test void rejectsInvalidAmount() throws Exception {
  String number=account("10.00");
  mvc.perform(post("/api/v1/accounts/"+number+"/deposits").with(user(email).roles("CUSTOMER"))
   .header("Idempotency-Key","bad-"+UUID.randomUUID()).contentType(MediaType.APPLICATION_JSON)
   .content(mapper.writeValueAsString(Map.of("amount","-1.00"))))
   .andExpect(status().isBadRequest());
 }

 @Test void registrationStoresPasswordAndAllowsBasicAuthentication() throws Exception {
  String registered="register-"+UUID.randomUUID()+"@example.com";
  mvc.perform(post("/api/v1/auth/register").contentType(MediaType.APPLICATION_JSON)
   .content(mapper.writeValueAsString(Map.of("name","Registered User","email",registered,"password","very-long-password-123"))))
   .andExpect(status().isCreated());
  mvc.perform(get("/api/v1/accounts").with(httpBasic(registered,"very-long-password-123")))
   .andExpect(status().isOk());
 }
}

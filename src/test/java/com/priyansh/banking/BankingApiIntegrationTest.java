package com.priyansh.banking;
import com.fasterxml.jackson.databind.ObjectMapper; import org.junit.jupiter.api.Test; import org.springframework.beans.factory.annotation.Autowired; import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc; import org.springframework.boot.test.context.SpringBootTest; import org.springframework.http.MediaType; import org.springframework.test.web.servlet.MockMvc;
import org.springframework.security.test.context.support.WithMockUser; import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*; import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
@SpringBootTest @AutoConfigureMockMvc @WithMockUser(username="test@example.com",roles="CUSTOMER") class BankingApiIntegrationTest {
 @Autowired MockMvc mvc; @Autowired ObjectMapper mapper;
 @Test void createsCustomerAccountAndDeposits() throws Exception {
  String c=mvc.perform(post("/api/v1/customers").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Test User\",\"email\":\"test@example.com\"}")).andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
  long id=mapper.readTree(c).get("id").asLong();
  String a=mvc.perform(post("/api/v1/accounts").contentType(MediaType.APPLICATION_JSON).content("{\"customerId\":"+id+",\"type\":\"SAVINGS\",\"openingBalance\":\"100.00\"}")).andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
  String number=mapper.readTree(a).get("accountNumber").asText();
  mvc.perform(post("/api/v1/accounts/"+number+"/deposits").contentType(MediaType.APPLICATION_JSON).content("{\"amount\":\"25.50\"}")).andExpect(status().isOk()).andExpect(jsonPath("$.balance").value(125.50));
 }
 @Test void rejectsInvalidAmount() throws Exception {mvc.perform(post("/api/v1/accounts/not-real/deposits").contentType(MediaType.APPLICATION_JSON).content("{\"amount\":\"-1.00\"}")).andExpect(status().isBadRequest());}
}
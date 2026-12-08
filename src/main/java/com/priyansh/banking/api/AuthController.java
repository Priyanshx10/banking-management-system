package com.priyansh.banking.api;

import com.priyansh.banking.domain.AppUser;
import com.priyansh.banking.domain.Customer;
import com.priyansh.banking.repository.AppUserRepository;
import com.priyansh.banking.repository.CustomerRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.Locale;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final CustomerRepository customers;
    private final AppUserRepository users;
    private final PasswordEncoder encoder;
    public AuthController(CustomerRepository c, AppUserRepository u, PasswordEncoder e) {
        customers=c; users=u; encoder=e;
    }
    public record RegisterRequest(@NotBlank @Size(max=120) String name,
        @NotBlank @Email @Size(max=180) String email,
        @NotBlank @Size(min=12,max=72) String password) {}
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Map<String,String> register(@Valid @RequestBody RegisterRequest request) {
        String email=request.email().trim().toLowerCase(Locale.ROOT);
        if (users.existsByEmailIgnoreCase(email) || customers.existsByEmailIgnoreCase(email))
            throw new ResponseStatusException(HttpStatus.CONFLICT,"Email is already registered");
        Customer customer=customers.save(new Customer(request.name().trim(),email));
        users.save(new AppUser(email,encoder.encode(request.password()),customer));
        return Map.of("message","Registration successful. Authenticate using HTTP Basic with your registered email and password.");
    }
}
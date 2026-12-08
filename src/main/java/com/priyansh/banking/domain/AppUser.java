package com.priyansh.banking.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name="app_users", uniqueConstraints=@UniqueConstraint(name="uk_app_user_email", columnNames="email"))
public class AppUser {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(nullable=false, length=180) private String email;
    @Column(nullable=false, length=100) private String passwordHash;
    @Column(nullable=false, length=20) private String role="CUSTOMER";
    @OneToOne(fetch=FetchType.LAZY, optional=false) @JoinColumn(name="customer_id", nullable=false, unique=true)
    private Customer customer;
    @Column(nullable=false, updatable=false) private Instant createdAt=Instant.now();
    protected AppUser() {}
    public AppUser(String email, String passwordHash, Customer customer) {
        this.email=email; this.passwordHash=passwordHash; this.customer=customer;
    }
    public Long getId(){return id;} public String getEmail(){return email;}
    public String getPasswordHash(){return passwordHash;} public String getRole(){return role;}
    public Customer getCustomer(){return customer;}
}
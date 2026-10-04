package com.electrician.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "business_profile")
public class BusinessProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "business_name", nullable = false, length = 150)
    private String businessName = "R. NIPEKSHA";

    @Column(name = "owner_name", nullable = false, length = 150)
    private String ownerName = "J. RAJAMANICKAM";

    @Column(length = 20)
    private String phone = "+91 98422 12345";

    @Column(length = 100)
    private String email = "contact@rnipeksha.com";

    @Column(length = 255)
    private String address = "104 Electrical Works Street, Coimbatore, Tamil Nadu - 641012";

    @Column(length = 50)
    private String timezone = "Asia/Kolkata";

    @Column(length = 10)
    private String currency = "INR";

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public BusinessProfile() {
    }

    public BusinessProfile(String businessName, String ownerName, String phone, String email, String address) {
        this.businessName = businessName;
        this.ownerName = ownerName;
        this.phone = phone;
        this.email = email;
        this.address = address;
        this.updatedAt = LocalDateTime.now();
    }

    @PrePersist
    @PreUpdate
    protected void onSave() {
        this.updatedAt = LocalDateTime.now();
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getBusinessName() {
        return businessName;
    }

    public void setBusinessName(String businessName) {
        this.businessName = businessName;
    }

    public String getOwnerName() {
        return ownerName;
    }

    public void setOwnerName(String ownerName) {
        this.ownerName = ownerName;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getTimezone() {
        return timezone;
    }

    public void setTimezone(String timezone) {
        this.timezone = timezone;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}

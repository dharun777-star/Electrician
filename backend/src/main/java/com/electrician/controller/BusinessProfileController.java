package com.electrician.controller;

import com.electrician.dto.BusinessProfileDto;
import com.electrician.service.BusinessProfileService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/business-profile")
public class BusinessProfileController {

    private final BusinessProfileService businessProfileService;

    public BusinessProfileController(BusinessProfileService businessProfileService) {
        this.businessProfileService = businessProfileService;
    }

    @GetMapping
    public ResponseEntity<BusinessProfileDto> getProfile() {
        return ResponseEntity.ok(businessProfileService.getProfile());
    }

    @PutMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BusinessProfileDto> updateProfile(@RequestBody BusinessProfileDto dto) {
        return ResponseEntity.ok(businessProfileService.updateProfile(dto));
    }
}

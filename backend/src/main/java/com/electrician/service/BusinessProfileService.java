package com.electrician.service;

import com.electrician.dto.BusinessProfileDto;
import com.electrician.entity.BusinessProfile;
import com.electrician.repository.BusinessProfileRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BusinessProfileService {

    private final BusinessProfileRepository businessProfileRepository;

    public BusinessProfileService(BusinessProfileRepository businessProfileRepository) {
        this.businessProfileRepository = businessProfileRepository;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public BusinessProfileDto getProfile() {
        BusinessProfile profile = businessProfileRepository.findFirstByOrderByIdAsc()
                .orElseGet(() -> {
                    BusinessProfile defaultProfile = new BusinessProfile(
                            "R. NIPEKSHA",
                            "J. RAJAMANICKAM",
                            "+91 98422 12345",
                            "contact@rnipeksha.com",
                            "104 Electrical Works Street, Coimbatore, Tamil Nadu - 641012"
                    );
                    return businessProfileRepository.save(defaultProfile);
                });

        return mapToDto(profile);
    }

    @Transactional
    public BusinessProfileDto updateProfile(BusinessProfileDto dto) {
        BusinessProfile profile = businessProfileRepository.findFirstByOrderByIdAsc()
                .orElseGet(BusinessProfile::new);

        if (dto.getBusinessName() != null && !dto.getBusinessName().trim().isEmpty()) {
            profile.setBusinessName(dto.getBusinessName().trim());
        }
        if (dto.getOwnerName() != null && !dto.getOwnerName().trim().isEmpty()) {
            profile.setOwnerName(dto.getOwnerName().trim());
        }
        if (dto.getPhone() != null) {
            profile.setPhone(dto.getPhone().trim());
        }
        if (dto.getEmail() != null) {
            profile.setEmail(dto.getEmail().trim());
        }
        if (dto.getAddress() != null) {
            profile.setAddress(dto.getAddress().trim());
        }
        if (dto.getTimezone() != null) {
            profile.setTimezone(dto.getTimezone().trim());
        }
        if (dto.getCurrency() != null) {
            profile.setCurrency(dto.getCurrency().trim());
        }

        BusinessProfile saved = businessProfileRepository.save(profile);
        return mapToDto(saved);
    }

    private BusinessProfileDto mapToDto(BusinessProfile p) {
        return new BusinessProfileDto(
                p.getId(),
                p.getBusinessName(),
                p.getOwnerName(),
                p.getPhone(),
                p.getEmail(),
                p.getAddress(),
                p.getTimezone(),
                p.getCurrency()
        );
    }
}

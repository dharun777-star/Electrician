package com.electrician.config;

import com.electrician.entity.BusinessProfile;
import com.electrician.entity.Role;
import com.electrician.entity.User;
import com.electrician.repository.BusinessProfileRepository;
import com.electrician.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final BusinessProfileRepository businessProfileRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           BusinessProfileRepository businessProfileRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.businessProfileRepository = businessProfileRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        // 1. Seed or update Business Profile for R. NIPEKSHA (Owner: J. RAJAMANICKAM)
        if (businessProfileRepository.count() == 0) {
            BusinessProfile profile = new BusinessProfile(
                    "R. NIPEKSHA",
                    "J. RAJAMANICKAM",
                    "+91 98422 12345",
                    "contact@rnipeksha.com",
                    "104 Electrical Works Street, Coimbatore, Tamil Nadu - 641012"
            );
            businessProfileRepository.save(profile);
            logger.info("Business Profile initialized: R. NIPEKSHA (Owner: J. RAJAMANICKAM)");
        } else {
            businessProfileRepository.findFirstByOrderByIdAsc().ifPresent(p -> {
                boolean changed = false;
                if (!"R. NIPEKSHA".equals(p.getBusinessName())) {
                    p.setBusinessName("R. NIPEKSHA");
                    changed = true;
                }
                if (!"J. RAJAMANICKAM".equals(p.getOwnerName())) {
                    p.setOwnerName("J. RAJAMANICKAM");
                    changed = true;
                }
                if (changed) {
                    businessProfileRepository.save(p);
                    logger.info("Updated existing Business Profile to R. NIPEKSHA (Owner: J. RAJAMANICKAM)");
                }
            });
        }

        // 2. Create Admin user if not exists
        if (!userRepository.existsByUsername("admin")) {
            User admin = new User(
                    "admin",
                    passwordEncoder.encode("admin123"),
                    Role.ROLE_ADMIN,
                    null
            );
            userRepository.save(admin);
            logger.info("Admin user created (admin / admin123)");
        }

        logger.info("Data initialization complete: Admin ready. All employees are added directly by Admin.");
    }
}

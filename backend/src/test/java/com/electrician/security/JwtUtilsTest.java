package com.electrician.security;

import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

class JwtUtilsTest {

    @Test
    void generatesAndValidatesTokenWithNonBase64RenderSecret() {
        JwtUtils jwtUtils = new JwtUtils();
        ReflectionTestUtils.setField(jwtUtils, "jwtSecret", "render-generated-short-secret-123");
        ReflectionTestUtils.setField(jwtUtils, "jwtExpirationMs", 86400000L);

        String token = jwtUtils.generateTokenForUser("admin", "ROLE_ADMIN", null);
        assertNotNull(token);
        assertTrue(jwtUtils.validateJwtToken(token));
        assertEquals("admin", jwtUtils.getUsernameFromJwtToken(token));
    }

    @Test
    void generatesAndValidatesTokenWithBase64Secret() {
        JwtUtils jwtUtils = new JwtUtils();
        ReflectionTestUtils.setField(jwtUtils, "jwtSecret", "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970");
        ReflectionTestUtils.setField(jwtUtils, "jwtExpirationMs", 86400000L);

        String token = jwtUtils.generateTokenForUser("admin", "ROLE_ADMIN", 1L);
        assertNotNull(token);
        assertTrue(jwtUtils.validateJwtToken(token));
        assertEquals("admin", jwtUtils.getUsernameFromJwtToken(token));
    }
}

package com.electrician.config;

import org.junit.jupiter.api.Test;
import org.springframework.boot.SpringApplication;
import org.springframework.core.env.MapPropertySource;
import org.springframework.mock.env.MockEnvironment;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class DatabaseUrlEnvironmentPostProcessorTest {

    private final DatabaseUrlEnvironmentPostProcessor processor = new DatabaseUrlEnvironmentPostProcessor();

    @Test
    void convertsRenderPostgresUrlToJdbc() {
        MockEnvironment env = new MockEnvironment();
        env.getPropertySources().addLast(new MapPropertySource("testEnv", Map.of(
                "DATABASE_URL", "postgresql://renderuser:secret%40123@dpg-abc123.singapore-postgres.render.com:5432/electrician_db"
        )));

        processor.postProcessEnvironment(env, new SpringApplication());

        assertEquals(
                "jdbc:postgresql://dpg-abc123.singapore-postgres.render.com:5432/electrician_db",
                env.getProperty("spring.datasource.url")
        );
        assertEquals("org.postgresql.Driver", env.getProperty("spring.datasource.driver-class-name"));
        assertEquals("renderuser", env.getProperty("spring.datasource.username"));
        assertEquals("secret@123", env.getProperty("spring.datasource.password"));
    }

    @Test
    void convertsMysqlUriToJdbc() {
        MockEnvironment env = new MockEnvironment();
        env.getPropertySources().addLast(new MapPropertySource("testEnv", Map.of(
                "DATABASE_URL", "mysql://myuser:mypass@mysql.host.com:3306/appdb"
        )));

        processor.postProcessEnvironment(env, new SpringApplication());

        assertTrue(env.getProperty("spring.datasource.url").startsWith("jdbc:mysql://mysql.host.com:3306/appdb?"));
        assertEquals("com.mysql.cj.jdbc.Driver", env.getProperty("spring.datasource.driver-class-name"));
        assertEquals("myuser", env.getProperty("spring.datasource.username"));
        assertEquals("mypass", env.getProperty("spring.datasource.password"));
    }

    @Test
    void fallsBackToH2WhenOnRenderWithoutDatabaseUrl() {
        MockEnvironment env = new MockEnvironment();
        env.getPropertySources().addLast(new MapPropertySource("testEnv", Map.of("RENDER", "true")));

        processor.postProcessEnvironment(env, new SpringApplication());

        assertTrue(env.getProperty("spring.datasource.url").startsWith("jdbc:h2:file:"));
        assertEquals("org.h2.Driver", env.getProperty("spring.datasource.driver-class-name"));
    }
}

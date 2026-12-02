package com.electrician.config;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;
import org.springframework.util.StringUtils;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/**
 * Normalizes cloud database URLs (Render PostgreSQL, Railway/Aiven MySQL)
 * into JDBC URLs and provides a safe embedded fallback when deployed on Render
 * without an external database configured.
 */
public class DatabaseUrlEnvironmentPostProcessor implements EnvironmentPostProcessor {

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        String rawUrl = firstNonBlank(
                environment.getProperty("SPRING_DATASOURCE_URL"),
                environment.getProperty("DATABASE_URL"),
                environment.getProperty("MYSQL_URL")
        );

        Map<String, Object> overrides = new HashMap<>();

        if (StringUtils.hasText(rawUrl)) {
            String trimmed = rawUrl.trim();
            if (trimmed.startsWith("postgres://") || trimmed.startsWith("postgresql://")) {
                applyUriUrl(trimmed, "postgresql", "org.postgresql.Driver", null, environment, overrides);
            } else if (trimmed.startsWith("mysql://")) {
                applyUriUrl(trimmed, "mysql", "com.mysql.cj.jdbc.Driver",
                        "useSSL=false&serverTimezone=Asia/Kolkata&allowPublicKeyRetrieval=true", environment, overrides);
            } else if (trimmed.startsWith("jdbc:postgresql://")) {
                overrides.put("spring.datasource.url", trimmed);
                overrides.put("spring.datasource.driver-class-name", "org.postgresql.Driver");
            } else if (trimmed.startsWith("jdbc:mysql://")) {
                overrides.put("spring.datasource.url", trimmed);
                overrides.put("spring.datasource.driver-class-name", "com.mysql.cj.jdbc.Driver");
            } else if (trimmed.startsWith("jdbc:h2:")) {
                overrides.put("spring.datasource.url", trimmed);
                overrides.put("spring.datasource.driver-class-name", "org.h2.Driver");
            }
        } else if ("true".equalsIgnoreCase(environment.getProperty("RENDER"))) {
            // Render container has no localhost MySQL; fall back to file-backed H2 in MySQL mode if no DB is attached
            overrides.put("spring.datasource.url", "jdbc:h2:file:/tmp/electrician_db;MODE=MySQL;DB_CLOSE_DELAY=-1");
            overrides.put("spring.datasource.driver-class-name", "org.h2.Driver");
            overrides.put("spring.datasource.username", "sa");
            overrides.put("spring.datasource.password", "");
        }

        if (!overrides.isEmpty()) {
            environment.getPropertySources().addFirst(new MapPropertySource("cloudDatabaseOverrides", overrides));
        }
    }

    private void applyUriUrl(String rawUri, String jdbcScheme, String driverClass, String defaultQuery,
                             ConfigurableEnvironment env, Map<String, Object> overrides) {
        try {
            URI uri = URI.create(rawUri);
            String host = uri.getHost();
            int port = uri.getPort();
            String path = uri.getPath() != null ? uri.getPath() : "";
            String query = uri.getRawQuery();

            StringBuilder jdbc = new StringBuilder("jdbc:").append(jdbcScheme).append("://").append(host);
            if (port > 0) {
                jdbc.append(':').append(port);
            }
            jdbc.append(path);

            if (StringUtils.hasText(query)) {
                jdbc.append('?').append(query);
            } else if (StringUtils.hasText(defaultQuery)) {
                jdbc.append('?').append(defaultQuery);
            }

            overrides.put("spring.datasource.url", jdbc.toString());
            overrides.put("spring.datasource.driver-class-name", driverClass);

            String userInfo = uri.getRawUserInfo();
            if (StringUtils.hasText(userInfo)) {
                String[] parts = userInfo.split(":", 2);
                if (!hasExplicitUsername(env) && parts.length >= 1 && StringUtils.hasText(parts[0])) {
                    overrides.put("spring.datasource.username", URLDecoder.decode(parts[0], StandardCharsets.UTF_8));
                }
                if (!hasExplicitPassword(env) && parts.length == 2) {
                    overrides.put("spring.datasource.password", URLDecoder.decode(parts[1], StandardCharsets.UTF_8));
                }
            }
        } catch (Exception ignored) {
            // Leave Spring's default binding if URI cannot be parsed
        }
    }

    private boolean hasExplicitUsername(ConfigurableEnvironment env) {
        return StringUtils.hasText(firstNonBlank(
                env.getProperty("SPRING_DATASOURCE_USERNAME"),
                env.getProperty("DATABASE_USERNAME"),
                env.getProperty("MYSQLUSER"),
                env.getProperty("MYSQL_USER")
        ));
    }

    private boolean hasExplicitPassword(ConfigurableEnvironment env) {
        return StringUtils.hasText(firstNonBlank(
                env.getProperty("SPRING_DATASOURCE_PASSWORD"),
                env.getProperty("DATABASE_PASSWORD"),
                env.getProperty("MYSQLPASSWORD"),
                env.getProperty("MYSQL_PASSWORD")
        ));
    }

    private String firstNonBlank(String... values) {
        for (String v : values) {
            if (StringUtils.hasText(v)) {
                return v;
            }
        }
        return null;
    }
}

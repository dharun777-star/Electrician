package com.electrician.config;

import com.electrician.security.CustomUserDetailsService;
import com.electrician.security.JwtAuthenticationFilter;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final CustomUserDetailsService userDetailsService;
    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(CustomUserDetailsService userDetailsService, JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.userDetailsService = userDetailsService;
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public DaoAuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder());
        return authProvider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authConfig) throws Exception {
        return authConfig.getAuthenticationManager();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(List.of("*"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        configuration.setAllowedHeaders(Arrays.asList("Authorization", "Content-Type", "Accept", "X-Requested-With"));
        configuration.setExposedHeaders(List.of("Authorization"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((request, response, authException) -> {
                            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                            response.setContentType("application/json");
                            response.getWriter().write("{\"status\":401,\"error\":\"Unauthorized\",\"message\":\"Session expired or authentication required\"}");
                        })
                )
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/auth/login", "/error").permitAll()
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        // Static resources & SPA client routes
                        .requestMatchers(
                                "/",
                                "/index.html",
                                "/assets/**",
                                "/images/**",
                                "/favicon.ico",
                                "/*.png",
                                "/*.jpg",
                                "/*.svg",
                                "/*.ico",
                                "/*.json",
                                "/login",
                                "/dashboard",
                                "/attendance",
                                "/employees",
                                "/employees/**",
                                "/work-logs",
                                "/salary",
                                "/locations",
                                "/reports",
                                "/settings",
                                "/checkin",
                                "/checkin/**",
                                "/track-checkin",
                                "/track-checkin/**"
                        ).permitAll()
                        // Public mobile location check-in & phone tracking
                        .requestMatchers(HttpMethod.POST, "/api/locations/public-checkin").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/locations/public-worker-info").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/locations/track").permitAll()
                        // Business Profile
                        .requestMatchers(HttpMethod.GET, "/api/business-profile").permitAll()
                        .requestMatchers(HttpMethod.PUT, "/api/business-profile").hasRole("ADMIN")

                        // Employee profile
                        .requestMatchers(HttpMethod.GET, "/api/employees/me").hasAnyRole("ADMIN", "EMPLOYEE")
                        .requestMatchers(HttpMethod.PUT, "/api/employees/me").hasAnyRole("ADMIN", "EMPLOYEE")
                        
                        // Attendance
                        .requestMatchers(HttpMethod.GET, "/api/attendance/me/**").hasAnyRole("ADMIN", "EMPLOYEE")
                        .requestMatchers(HttpMethod.GET, "/api/attendance/summary").hasAnyRole("ADMIN", "EMPLOYEE")
                        .requestMatchers(HttpMethod.POST, "/api/attendance/mark-self").hasAnyRole("ADMIN", "EMPLOYEE")
                        
                        // Work logs
                        .requestMatchers("/api/work-logs/start").hasAnyRole("ADMIN", "EMPLOYEE")
                        .requestMatchers("/api/work-logs/end").hasAnyRole("ADMIN", "EMPLOYEE")
                        .requestMatchers("/api/work-logs/active").hasAnyRole("ADMIN", "EMPLOYEE")
                        .requestMatchers("/api/work-logs/my-history").hasAnyRole("ADMIN", "EMPLOYEE")
                        
                        // Salary
                        .requestMatchers(HttpMethod.GET, "/api/salary/me").hasAnyRole("ADMIN", "EMPLOYEE")
                        .requestMatchers(HttpMethod.GET, "/api/salary/my-history").hasAnyRole("ADMIN", "EMPLOYEE")
                        
                        // Dashboard
                        .requestMatchers(HttpMethod.GET, "/api/dashboard/stats").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/dashboard/employee-summary").hasAnyRole("ADMIN", "EMPLOYEE")
                        
                        // Admin-only management endpoints
                        .requestMatchers("/api/employees/**").hasRole("ADMIN")
                        .requestMatchers("/api/attendance/**").hasRole("ADMIN")
                        .requestMatchers("/api/work-logs/**").hasRole("ADMIN")
                        .requestMatchers("/api/salary/**").hasRole("ADMIN")
                        .requestMatchers("/api/locations/**").hasRole("ADMIN")
                        .requestMatchers("/api/reports/**").hasRole("ADMIN")
                        
                        .anyRequest().authenticated()
                );

        http.authenticationProvider(authenticationProvider());
        http.addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}

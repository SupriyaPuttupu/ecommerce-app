package com.ecommerce.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.ecommerce.config.JwtProperties;
import com.ecommerce.entity.User;
import com.ecommerce.entity.UserRole;
import com.ecommerce.security.AuthenticatedUser;
import io.jsonwebtoken.JwtException;
import java.time.Duration;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class JwtServiceTest {

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        JwtProperties properties = new JwtProperties();
        properties.setSecret("unit-test-jwt-secret-with-more-than-32-characters");
        properties.setExpiration(Duration.ofHours(2));
        jwtService = new JwtService(properties);
    }

    @Test
    void generateTokenCanBeParsedIntoAuthenticatedUser() {
        User user = new User("admin@example.com", "admin", "hash", UserRole.ADMIN);
        user.setId(10L);

        String token = jwtService.generateToken(user);
        AuthenticatedUser authenticatedUser = jwtService.parseToken(token);

        assertThat(authenticatedUser.id()).isEqualTo(10L);
        assertThat(authenticatedUser.email()).isEqualTo("admin@example.com");
        assertThat(authenticatedUser.role()).isEqualTo(UserRole.ADMIN);
        assertThat(authenticatedUser.authorities())
                .extracting("authority")
                .containsExactly("ROLE_ADMIN");
    }

    @Test
    void parseTokenRejectsTamperedToken() {
        User user = new User("customer@example.com", "customer", "hash", UserRole.CUSTOMER);
        user.setId(1L);

        String token = jwtService.generateToken(user);

        assertThatThrownBy(() -> jwtService.parseToken(token + "tampered"))
                .isInstanceOf(JwtException.class);
    }

    @Test
    void exposesExpirationInSeconds() {
        assertThat(jwtService.expiresInSeconds()).isEqualTo(7200L);
    }
}

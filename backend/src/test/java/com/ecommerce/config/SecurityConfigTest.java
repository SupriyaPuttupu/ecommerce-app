package com.ecommerce.config;

import static org.assertj.core.api.Assertions.assertThat;

import com.ecommerce.service.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class SecurityConfigTest {

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @Test
    void passwordEncoderUsesBCrypt() {
        String hash = passwordEncoder.encode("Password123");

        assertThat(passwordEncoder).isInstanceOf(BCryptPasswordEncoder.class);
        assertThat(hash).startsWith("$2");
        assertThat(passwordEncoder.matches("Password123", hash)).isTrue();
    }

    @Test
    void jwtServiceBeanIsCreated() {
        assertThat(jwtService).isNotNull();
    }
}

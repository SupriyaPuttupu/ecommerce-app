package com.ecommerce.config;

import static org.assertj.core.api.Assertions.assertThat;

import com.ecommerce.entity.User;
import com.ecommerce.entity.UserRole;
import com.ecommerce.service.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class SecurityMiddlewareTest {

    @LocalServerPort
    private int port;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private TestRestTemplate restTemplate;

    @Test
    void protectedCustomerRouteRequiresAuthentication() {
        ResponseEntity<String> response = restTemplate.getForEntity(url("/api/cart/probe"), String.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(response.getBody()).contains("UNAUTHENTICATED");
    }

    @Test
    void adminRouteRejectsCustomerRole() {
        ResponseEntity<String> response = restTemplate.exchange(
                url("/api/admin/probe"),
                org.springframework.http.HttpMethod.GET,
                withBearerToken(UserRole.CUSTOMER),
                String.class
        );

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(response.getBody()).contains("FORBIDDEN");
    }

    @Test
    void customerRouteAllowsCustomerRoleBeforeControllerResolution() {
        ResponseEntity<String> response = restTemplate.exchange(
                url("/api/cart/probe"),
                org.springframework.http.HttpMethod.GET,
                withBearerToken(UserRole.CUSTOMER),
                String.class
        );

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
    }

    private HttpEntity<Void> withBearerToken(UserRole role) {
        User user = new User(role.name().toLowerCase() + "@example.com", role.name().toLowerCase(), "hash", role);
        user.setId(role == UserRole.ADMIN ? 2L : 1L);

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(jwtService.generateToken(user));
        return new HttpEntity<>(headers);
    }

    private String url(String path) {
        return "http://localhost:" + port + path;
    }
}

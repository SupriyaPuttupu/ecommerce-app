package com.ecommerce.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.allOf;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.ecommerce.entity.User;
import com.ecommerce.entity.UserRole;
import com.ecommerce.service.JwtService;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SecurityMiddlewareTest {

    @LocalServerPort
    private int port;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private TestRestTemplate restTemplate;

    @Autowired
    private MockMvc mockMvc;

    @Test
    void authPreflightAllowsReactFrontendOrigin() throws Exception {
        for (String authPath : List.of("/api/auth/login", "/api/auth/register")) {
            mockMvc.perform(options(authPath)
                            .header("Origin", "http://localhost:5173")
                            .header("Access-Control-Request-Method", "POST")
                            .header("Access-Control-Request-Headers", "Content-Type,Authorization"))
                    .andExpect(status().isOk())
                    .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"))
                    .andExpect(header().string("Access-Control-Allow-Methods", containsString("POST")))
                    .andExpect(header().string(
                            "Access-Control-Allow-Headers",
                            allOf(containsString("Content-Type"), containsString("Authorization"))
                    ));
        }
    }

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
                HttpMethod.GET,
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
                HttpMethod.GET,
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

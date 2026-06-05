package com.ecommerce.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

import com.ecommerce.dto.cart.CartResponse;
import com.ecommerce.entity.User;
import com.ecommerce.entity.UserRole;
import com.ecommerce.service.CartService;
import com.ecommerce.service.JwtService;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class CartAuthorizationTest {

    @LocalServerPort
    private int port;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private TestRestTemplate restTemplate;

    @MockBean
    private CartService cartService;

    @Test
    void cartRequiresAuthentication() {
        ResponseEntity<String> response = restTemplate.getForEntity(url("/api/cart"), String.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(response.getBody()).contains("UNAUTHENTICATED");
    }

    @Test
    void cartRejectsAdminRole() {
        ResponseEntity<String> response = restTemplate.exchange(
                url("/api/cart"),
                HttpMethod.GET,
                withBearerToken(UserRole.ADMIN),
                String.class
        );

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(response.getBody()).contains("FORBIDDEN");
    }

    @Test
    void cartAllowsCustomerRole() {
        when(cartService.getActiveCart(1L)).thenReturn(new CartResponse(11L, 1L, List.of(), BigDecimal.ZERO));

        ResponseEntity<String> response = restTemplate.exchange(
                url("/api/cart"),
                HttpMethod.GET,
                withBearerToken(UserRole.CUSTOMER),
                String.class
        );

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).contains("\"customerId\":1");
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

package com.ecommerce.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

import com.ecommerce.dto.payment.MockPaymentRequest;
import com.ecommerce.dto.payment.PaymentResponse;
import com.ecommerce.entity.OrderStatus;
import com.ecommerce.entity.PaymentStatus;
import com.ecommerce.entity.User;
import com.ecommerce.entity.UserRole;
import com.ecommerce.service.JwtService;
import com.ecommerce.service.OrderService;
import com.ecommerce.service.PaymentService;
import java.math.BigDecimal;
import java.time.Instant;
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
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class OrderPaymentAuthorizationTest {

    @LocalServerPort
    private int port;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private TestRestTemplate restTemplate;

    @MockBean
    private OrderService orderService;

    @MockBean
    private PaymentService paymentService;

    @Test
    void ordersRequireAuthentication() {
        ResponseEntity<String> response = restTemplate.getForEntity(url("/api/orders"), String.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(response.getBody()).contains("UNAUTHENTICATED");
    }

    @Test
    void ordersRejectAdminRole() {
        ResponseEntity<String> response = restTemplate.exchange(
                url("/api/orders"),
                HttpMethod.GET,
                withBearerToken(UserRole.ADMIN),
                String.class
        );

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(response.getBody()).contains("FORBIDDEN");
    }

    @Test
    void ordersAllowCustomerRole() {
        when(orderService.listCustomerOrders(1L)).thenReturn(List.of());

        ResponseEntity<String> response = restTemplate.exchange(
                url("/api/orders"),
                HttpMethod.GET,
                withBearerToken(UserRole.CUSTOMER),
                String.class
        );

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isEqualTo("[]");
    }

    @Test
    void paymentsRequireAuthentication() {
        ResponseEntity<String> response = restTemplate.getForEntity(url("/api/payments/probe"), String.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(response.getBody()).contains("UNAUTHENTICATED");
    }

    @Test
    void paymentsRejectAdminRole() {
        ResponseEntity<String> response = restTemplate.exchange(
                url("/api/payments/probe"),
                HttpMethod.GET,
                withBearerToken(UserRole.ADMIN),
                String.class
        );

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(response.getBody()).contains("FORBIDDEN");
    }

    @Test
    void paymentsAllowCustomerRole() {
        when(paymentService.processMockPayment(eq(1L), any(MockPaymentRequest.class))).thenReturn(new PaymentResponse(
                501L,
                101L,
                "MOCK-20260605-0001",
                PaymentStatus.PAID,
                OrderStatus.PAID,
                new BigDecimal("179.98"),
                null,
                Instant.parse("2026-06-05T00:00:00Z")
        ));

        ResponseEntity<String> response = restTemplate.postForEntity(
                url("/api/payments"),
                paymentBody(UserRole.CUSTOMER),
                String.class
        );

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).contains("MOCK-20260605-0001");
    }

    private HttpEntity<String> paymentBody(UserRole role) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        if (role != null) {
            headers.setBearerAuth(jwtService.generateToken(user(role)));
        }

        return new HttpEntity<>("{\"orderId\":101,\"successful\":true}", headers);
    }

    private HttpEntity<Void> withBearerToken(UserRole role) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(jwtService.generateToken(user(role)));
        return new HttpEntity<>(headers);
    }

    private User user(UserRole role) {
        User user = new User(role.name().toLowerCase() + "@example.com", role.name().toLowerCase(), "hash", role);
        user.setId(role == UserRole.ADMIN ? 2L : 1L);
        return user;
    }

    private String url(String path) {
        return "http://localhost:" + port + path;
    }
}

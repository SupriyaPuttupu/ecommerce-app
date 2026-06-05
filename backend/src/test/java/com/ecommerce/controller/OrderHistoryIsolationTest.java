package com.ecommerce.controller;

import static org.assertj.core.api.Assertions.assertThat;

import com.ecommerce.dto.order.OrderItemResponse;
import com.ecommerce.dto.order.OrderResponse;
import com.ecommerce.entity.OrderStatus;
import com.ecommerce.entity.PaymentStatus;
import com.ecommerce.entity.User;
import com.ecommerce.entity.UserRole;
import com.ecommerce.service.JwtService;
import com.ecommerce.service.OrderService;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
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
class OrderHistoryIsolationTest {

    @LocalServerPort
    private int port;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private TestRestTemplate restTemplate;

    @MockBean
    private OrderService orderService;

    @Test
    void customerOrderHistoryContainsOnlyTheAuthenticatedCustomersOrders() {
        org.mockito.Mockito.when(orderService.listCustomerOrders(1L)).thenReturn(customerOrders(1L));

        ResponseEntity<String> response = restTemplate.exchange(
                url("/api/orders"),
                HttpMethod.GET,
                withBearerToken(1L),
                String.class
        );

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).contains("\"customerId\":1");
        assertThat(response.getBody()).doesNotContain("\"customerId\":2");
    }

    private List<OrderResponse> customerOrders(Long customerId) {
        List<OrderResponse> orders = new ArrayList<>();

        for (long id = 1; id <= 20; id++) {
            orders.add(new OrderResponse(
                    id,
                    customerId,
                    id % 2 == 0 ? OrderStatus.PAID : OrderStatus.PENDING_PAYMENT,
                    id % 2 == 0 ? PaymentStatus.PAID : PaymentStatus.FAILED,
                    new BigDecimal("89.99"),
                    List.of(new OrderItemResponse(
                            id + 100,
                            7L,
                            "Trail Shoe",
                            "Footwear",
                            new BigDecimal("89.99"),
                            1,
                            new BigDecimal("89.99"),
                            "https://example.com/trail-shoe.jpg"
                    )),
                    Instant.parse("2026-06-05T00:00:00Z")
            ));
        }

        return orders;
    }

    private HttpEntity<Void> withBearerToken(Long customerId) {
        User user = new User("customer" + customerId + "@example.com", "customer" + customerId, "hash", UserRole.CUSTOMER);
        user.setId(customerId);

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(jwtService.generateToken(user));
        return new HttpEntity<>(headers);
    }

    private String url(String path) {
        return "http://localhost:" + port + path;
    }
}

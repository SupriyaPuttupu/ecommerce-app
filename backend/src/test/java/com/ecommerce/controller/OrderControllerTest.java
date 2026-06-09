package com.ecommerce.controller;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.ecommerce.dto.cart.CartItemResponse;
import com.ecommerce.dto.cart.CartResponse;
import com.ecommerce.dto.order.OrderItemResponse;
import com.ecommerce.dto.order.OrderResponse;
import com.ecommerce.entity.OrderStatus;
import com.ecommerce.entity.PaymentStatus;
import com.ecommerce.entity.UserRole;
import com.ecommerce.exception.ApiException;
import com.ecommerce.exception.GlobalExceptionHandler;
import com.ecommerce.security.AuthenticatedUser;
import com.ecommerce.service.JwtService;
import com.ecommerce.service.OrderService;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(OrderController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import(GlobalExceptionHandler.class)
class OrderControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private OrderService orderService;

    @MockBean
    private JwtService jwtService;

    @BeforeEach
    void setUpSecurityContext() {
        SecurityContextHolder.getContext().setAuthentication(customerAuthentication());
    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void createOrderFromCartReturnsPendingOrderWithSnapshots() throws Exception {
        when(orderService.createOrderFromCart(1L)).thenReturn(orderResponse(
                101L,
                OrderStatus.PENDING_PAYMENT,
                PaymentStatus.PENDING,
                1L
        ));

        mockMvc.perform(post("/api/orders")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(101))
                .andExpect(jsonPath("$.customerId").value(1))
                .andExpect(jsonPath("$.status").value("PENDING_PAYMENT"))
                .andExpect(jsonPath("$.paymentStatus").value("PENDING"))
                .andExpect(jsonPath("$.items[0].productId").value(7))
                .andExpect(jsonPath("$.items[0].productName").value("Trail Shoe"))
                .andExpect(jsonPath("$.items[0].unitPrice").value(89.99))
                .andExpect(jsonPath("$.items[0].lineTotal").value(179.98))
                .andExpect(jsonPath("$.totalAmount").value(179.98));

        verify(orderService).createOrderFromCart(1L);
    }

    @Test
    void createOrderRejectsEmptyCart() throws Exception {
        when(orderService.createOrderFromCart(1L)).thenThrow(
                new ApiException(HttpStatus.BAD_REQUEST, "EMPTY_CART", "Cart is empty")
        );

        mockMvc.perform(post("/api/orders"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("EMPTY_CART"));
    }

    @Test
    void listOrdersReturnsCurrentCustomerHistory() throws Exception {
        when(orderService.listCustomerOrders(1L)).thenReturn(List.of(
                orderResponse(101L, OrderStatus.PAID, PaymentStatus.PAID, 1L),
                orderResponse(102L, OrderStatus.PENDING_PAYMENT, PaymentStatus.FAILED, 1L)
        ));

        mockMvc.perform(get("/api/orders")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(101))
                .andExpect(jsonPath("$[0].customerId").value(1))
                .andExpect(jsonPath("$[0].paymentStatus").value("PAID"))
                .andExpect(jsonPath("$[1].paymentStatus").value("FAILED"));

        verify(orderService).listCustomerOrders(1L);
    }

    @Test
    void cancelOrderReturnsCanceledOrderForCurrentCustomer() throws Exception {
        when(orderService.cancelOrder(1L, 102L)).thenReturn(orderResponse(
                102L,
                OrderStatus.CANCELED,
                PaymentStatus.PENDING,
                1L
        ));

        mockMvc.perform(post("/api/orders/102/cancel")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(102))
                .andExpect(jsonPath("$.customerId").value(1))
                .andExpect(jsonPath("$.status").value("CANCELED"))
                .andExpect(jsonPath("$.paymentStatus").value("PENDING"));

        verify(orderService).cancelOrder(1L, 102L);
    }

    @Test
    void moveOrderItemsBackToCartReturnsUpdatedCart() throws Exception {
        when(orderService.moveOrderItemsBackToCart(1L, 102L)).thenReturn(cartResponse());

        mockMvc.perform(post("/api/orders/102/move-back-to-cart")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(11))
                .andExpect(jsonPath("$.customerId").value(1))
                .andExpect(jsonPath("$.items[0].productId").value(7))
                .andExpect(jsonPath("$.items[0].quantity").value(2))
                .andExpect(jsonPath("$.totalAmount").value(179.98));

        verify(orderService).moveOrderItemsBackToCart(1L, 102L);
    }

    @Test
    void cancelOrderRejectsNonPendingOrder() throws Exception {
        when(orderService.cancelOrder(1L, 102L)).thenThrow(
                new ApiException(HttpStatus.CONFLICT, "ORDER_NOT_PENDING", "Only pending orders can be changed")
        );

        mockMvc.perform(post("/api/orders/102/cancel"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("ORDER_NOT_PENDING"));
    }

    private CartResponse cartResponse() {
        return new CartResponse(
                11L,
                1L,
                List.of(new CartItemResponse(
                        21L,
                        7L,
                        "Trail Shoe",
                        new BigDecimal("89.99"),
                        2,
                        new BigDecimal("179.98"),
                        12,
                        "https://example.com/trail-shoe.jpg"
                )),
                new BigDecimal("179.98")
        );
    }

    private OrderResponse orderResponse(
            Long id,
            OrderStatus status,
            PaymentStatus paymentStatus,
            Long customerId
    ) {
        return new OrderResponse(
                id,
                customerId,
                status,
                paymentStatus,
                new BigDecimal("179.98"),
                List.of(new OrderItemResponse(
                        201L,
                        7L,
                        "Trail Shoe",
                        "Footwear",
                        new BigDecimal("89.99"),
                        2,
                        new BigDecimal("179.98"),
                        "https://example.com/trail-shoe.jpg"
                )),
                Instant.parse("2026-06-05T00:00:00Z")
        );
    }

    private UsernamePasswordAuthenticationToken customerAuthentication() {
        AuthenticatedUser user = new AuthenticatedUser(1L, "customer@example.com", UserRole.CUSTOMER);
        return new UsernamePasswordAuthenticationToken(user, null, user.authorities());
    }
}

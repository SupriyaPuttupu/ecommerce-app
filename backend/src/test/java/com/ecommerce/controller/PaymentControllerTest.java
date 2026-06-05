package com.ecommerce.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.ecommerce.dto.payment.MockPaymentRequest;
import com.ecommerce.dto.payment.PaymentResponse;
import com.ecommerce.entity.OrderStatus;
import com.ecommerce.entity.PaymentStatus;
import com.ecommerce.entity.UserRole;
import com.ecommerce.exception.GlobalExceptionHandler;
import com.ecommerce.security.AuthenticatedUser;
import com.ecommerce.service.JwtService;
import com.ecommerce.service.PaymentService;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.math.BigDecimal;
import java.time.Instant;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(PaymentController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import(GlobalExceptionHandler.class)
class PaymentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private PaymentService paymentService;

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
    void successfulMockPaymentReturnsPaidStateAndTransactionId() throws Exception {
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

        mockMvc.perform(post("/api/payments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new MockPaymentRequest(101L, true, null))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.transactionId").value("MOCK-20260605-0001"))
                .andExpect(jsonPath("$.paymentStatus").value("PAID"))
                .andExpect(jsonPath("$.orderStatus").value("PAID"))
                .andExpect(jsonPath("$.amount").value(179.98));

        verify(paymentService).processMockPayment(eq(1L), any(MockPaymentRequest.class));
    }

    @Test
    void failedMockPaymentReturnsFailedStateAndReference() throws Exception {
        when(paymentService.processMockPayment(eq(1L), any(MockPaymentRequest.class))).thenReturn(new PaymentResponse(
                502L,
                101L,
                "MOCK-20260605-0002",
                PaymentStatus.FAILED,
                OrderStatus.PENDING_PAYMENT,
                new BigDecimal("179.98"),
                "Card declined by mock gateway",
                Instant.parse("2026-06-05T00:00:00Z")
        ));

        mockMvc.perform(post("/api/payments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new MockPaymentRequest(101L, false, "Card declined by mock gateway")
                        )))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.transactionId").value("MOCK-20260605-0002"))
                .andExpect(jsonPath("$.paymentStatus").value("FAILED"))
                .andExpect(jsonPath("$.orderStatus").value("PENDING_PAYMENT"))
                .andExpect(jsonPath("$.failureReason").value("Card declined by mock gateway"));
    }

    @Test
    void mockPaymentRejectsMissingOrderId() throws Exception {
        mockMvc.perform(post("/api/payments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new MockPaymentRequest(null, true, null))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));

        verifyNoInteractions(paymentService);
    }

    private UsernamePasswordAuthenticationToken customerAuthentication() {
        AuthenticatedUser user = new AuthenticatedUser(1L, "customer@example.com", UserRole.CUSTOMER);
        return new UsernamePasswordAuthenticationToken(user, null, user.authorities());
    }
}

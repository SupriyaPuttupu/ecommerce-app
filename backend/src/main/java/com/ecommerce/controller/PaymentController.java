package com.ecommerce.controller;

import com.ecommerce.dto.payment.MockPaymentRequest;
import com.ecommerce.dto.payment.PaymentResponse;
import com.ecommerce.security.AuthenticatedUser;
import com.ecommerce.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/payments")
@Tag(name = "Mock Payments")
@SecurityRequirement(name = "bearerAuth")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping
    @Operation(summary = "Process a mock payment for a customer-owned order")
    public PaymentResponse processPayment(
            @AuthenticationPrincipal AuthenticatedUser user,
            @Valid @RequestBody MockPaymentRequest request
    ) {
        return paymentService.processMockPayment(user.id(), request);
    }
}

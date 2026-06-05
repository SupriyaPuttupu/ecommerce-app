package com.ecommerce.dto.payment;

import com.ecommerce.entity.OrderStatus;
import com.ecommerce.entity.PaymentStatus;
import java.math.BigDecimal;
import java.time.Instant;

public record PaymentResponse(
        Long id,
        Long orderId,
        String transactionId,
        PaymentStatus paymentStatus,
        OrderStatus orderStatus,
        BigDecimal amount,
        String failureReason,
        Instant createdAt
) {
}

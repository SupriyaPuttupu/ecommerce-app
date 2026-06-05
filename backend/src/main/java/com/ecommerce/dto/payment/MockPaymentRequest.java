package com.ecommerce.dto.payment;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record MockPaymentRequest(
        @NotNull(message = "Order ID is required")
        @Positive(message = "Order ID must be positive")
        Long orderId,

        @NotNull(message = "Payment outcome is required")
        Boolean successful,

        @Size(max = 500, message = "Failure reason must be 500 characters or less")
        String failureReason
) {
}

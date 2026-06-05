package com.ecommerce.dto.order;

import java.math.BigDecimal;

public record OrderItemResponse(
        Long id,
        Long productId,
        String productName,
        String categoryName,
        BigDecimal unitPrice,
        int quantity,
        BigDecimal lineTotal,
        String imageUrl
) {
}

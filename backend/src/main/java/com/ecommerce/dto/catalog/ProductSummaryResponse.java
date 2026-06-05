package com.ecommerce.dto.catalog;

import java.math.BigDecimal;

public record ProductSummaryResponse(
        Long id,
        String name,
        Long categoryId,
        String categoryName,
        BigDecimal price,
        int stockQuantity,
        String imageUrl
) {
}

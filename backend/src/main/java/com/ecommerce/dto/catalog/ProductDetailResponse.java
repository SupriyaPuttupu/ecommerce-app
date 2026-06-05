package com.ecommerce.dto.catalog;

import java.math.BigDecimal;

public record ProductDetailResponse(
        Long id,
        String name,
        String description,
        CategoryResponse category,
        BigDecimal price,
        int stockQuantity,
        String imageUrl,
        boolean active
) {
}

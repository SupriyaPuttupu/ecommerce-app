package com.ecommerce.dto.admin;

import java.math.BigDecimal;
import java.time.Instant;

public record ProductAdminResponse(
        Long id,
        String name,
        String description,
        Long categoryId,
        String categoryName,
        BigDecimal price,
        int stockQuantity,
        String imageUrl,
        boolean active,
        Instant createdAt,
        Instant updatedAt
) {
}

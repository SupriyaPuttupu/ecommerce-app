package com.ecommerce.dto.catalog;

import java.math.BigDecimal;

public record ProductSearchRequest(
        String search,
        Long categoryId,
        BigDecimal minPrice,
        BigDecimal maxPrice,
        int page,
        int size
) {
}

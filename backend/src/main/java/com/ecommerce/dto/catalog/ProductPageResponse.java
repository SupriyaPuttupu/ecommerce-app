package com.ecommerce.dto.catalog;

import java.util.List;

public record ProductPageResponse(
        List<ProductSummaryResponse> products,
        int page,
        int size,
        long totalElements,
        int totalPages
) {
}

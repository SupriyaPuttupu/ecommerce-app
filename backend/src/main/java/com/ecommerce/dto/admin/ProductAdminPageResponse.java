package com.ecommerce.dto.admin;

import java.util.List;

public record ProductAdminPageResponse(
        List<ProductAdminResponse> products,
        int page,
        int size,
        long totalElements,
        int totalPages
) {
}

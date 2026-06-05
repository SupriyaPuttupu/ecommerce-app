package com.ecommerce.dto.admin;

import java.time.Instant;

public record CategoryAdminResponse(
        Long id,
        String name,
        String description,
        boolean active,
        Instant createdAt,
        Instant updatedAt
) {
}

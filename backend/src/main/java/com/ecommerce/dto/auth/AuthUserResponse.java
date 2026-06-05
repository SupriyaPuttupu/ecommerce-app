package com.ecommerce.dto.auth;

import com.ecommerce.entity.UserRole;

public record AuthUserResponse(
        Long id,
        String email,
        String username,
        UserRole role
) {
}

package com.ecommerce.dto.auth;

public record AuthResponse(
        String tokenType,
        String accessToken,
        long expiresInSeconds,
        AuthUserResponse user
) {
}

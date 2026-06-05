package com.ecommerce.dto.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LoginRequest(
        @NotBlank(message = "Email or username is required")
        @Size(max = 320, message = "Email or username must be 320 characters or fewer")
        String identifier,

        @NotBlank(message = "Password is required")
        @Size(max = 100, message = "Password must be 100 characters or fewer")
        String password
) {
}

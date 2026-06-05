package com.ecommerce.dto.admin;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record ProductRequest(
        @NotBlank(message = "Product name is required")
        @Size(max = 160, message = "Product name must be 160 characters or fewer")
        String name,

        @NotBlank(message = "Product description is required")
        @Size(max = 2000, message = "Product description must be 2000 characters or fewer")
        String description,

        @NotNull(message = "Category ID is required")
        Long categoryId,

        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.01", message = "Price must be at least 0.01")
        BigDecimal price,

        @NotNull(message = "Stock quantity is required")
        @Min(value = 0, message = "Stock quantity cannot be negative")
        Integer stockQuantity,

        @NotBlank(message = "Image URL is required")
        @Size(max = 1000, message = "Image URL must be 1000 characters or fewer")
        String imageUrl,

        Boolean active
) {
}

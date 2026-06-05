package com.ecommerce.controller;

import com.ecommerce.dto.catalog.CategoryResponse;
import com.ecommerce.dto.catalog.ProductDetailResponse;
import com.ecommerce.dto.catalog.ProductPageResponse;
import com.ecommerce.dto.catalog.ProductSearchRequest;
import com.ecommerce.service.CatalogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping("/api/catalog")
@Tag(name = "Customer Catalog")
@SecurityRequirement(name = "bearerAuth")
public class CatalogController {

    private final CatalogService catalogService;

    public CatalogController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping("/products")
    @Operation(summary = "List active products with search, filters, and pagination")
    public ProductPageResponse listProducts(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) @Positive(message = "Category ID must be positive") Long categoryId,
            @RequestParam(required = false) @DecimalMin(value = "0.00", message = "Minimum price cannot be negative") BigDecimal minPrice,
            @RequestParam(required = false) @DecimalMin(value = "0.00", message = "Maximum price cannot be negative") BigDecimal maxPrice,
            @RequestParam(defaultValue = "0") @Min(value = 0, message = "Page cannot be negative") int page,
            @RequestParam(defaultValue = "20") @Min(value = 1, message = "Page size must be at least 1") @Max(value = 100, message = "Page size cannot exceed 100") int size
    ) {
        return catalogService.listProducts(new ProductSearchRequest(
                search,
                categoryId,
                minPrice,
                maxPrice,
                page,
                size
        ));
    }

    @GetMapping("/products/{id}")
    @Operation(summary = "Get active product details")
    public ProductDetailResponse getProductDetail(@PathVariable Long id) {
        return catalogService.getProductDetail(id);
    }

    @GetMapping("/categories")
    @Operation(summary = "List active categories for catalog filtering")
    public List<CategoryResponse> listCategories() {
        return catalogService.listCategories();
    }
}

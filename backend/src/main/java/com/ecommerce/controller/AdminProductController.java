package com.ecommerce.controller;

import com.ecommerce.dto.admin.ProductAdminPageResponse;
import com.ecommerce.dto.admin.ProductAdminResponse;
import com.ecommerce.dto.admin.ProductRequest;
import com.ecommerce.service.ProductAdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping("/api/admin/products")
@Tag(name = "Admin Products")
@SecurityRequirement(name = "bearerAuth")
public class AdminProductController {

    private final ProductAdminService productAdminService;

    public AdminProductController(ProductAdminService productAdminService) {
        this.productAdminService = productAdminService;
    }

    @GetMapping
    @Operation(summary = "List all products including inactive products")
    public ProductAdminPageResponse listProducts(
            @RequestParam(defaultValue = "0") @Min(value = 0, message = "Page cannot be negative") int page,
            @RequestParam(defaultValue = "20") @Min(value = 1, message = "Page size must be at least 1") @Max(value = 100, message = "Page size cannot exceed 100") int size
    ) {
        return productAdminService.listAll(page, size);
    }

    @PostMapping
    @Operation(summary = "Create a product")
    public ResponseEntity<ProductAdminResponse> create(@Valid @RequestBody ProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productAdminService.create(request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a product")
    public ProductAdminResponse update(@PathVariable Long id, @Valid @RequestBody ProductRequest request) {
        return productAdminService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Deactivate a product")
    public ResponseEntity<Void> deactivate(@PathVariable Long id) {
        productAdminService.deactivate(id);
        return ResponseEntity.noContent().build();
    }
}

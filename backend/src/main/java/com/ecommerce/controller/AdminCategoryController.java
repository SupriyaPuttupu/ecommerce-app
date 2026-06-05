package com.ecommerce.controller;

import com.ecommerce.dto.admin.CategoryAdminResponse;
import com.ecommerce.dto.admin.CategoryRequest;
import com.ecommerce.service.CategoryAdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/categories")
@Tag(name = "Admin Categories")
@SecurityRequirement(name = "bearerAuth")
public class AdminCategoryController {

    private final CategoryAdminService categoryAdminService;

    public AdminCategoryController(CategoryAdminService categoryAdminService) {
        this.categoryAdminService = categoryAdminService;
    }

    @GetMapping
    @Operation(summary = "List all categories including inactive categories")
    public List<CategoryAdminResponse> listCategories() {
        return categoryAdminService.listAll();
    }

    @PostMapping
    @Operation(summary = "Create a category")
    public ResponseEntity<CategoryAdminResponse> create(@Valid @RequestBody CategoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(categoryAdminService.create(request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a category")
    public CategoryAdminResponse update(@PathVariable Long id, @Valid @RequestBody CategoryRequest request) {
        return categoryAdminService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Deactivate a category")
    public ResponseEntity<Void> deactivate(@PathVariable Long id) {
        categoryAdminService.deactivate(id);
        return ResponseEntity.noContent().build();
    }
}

package com.ecommerce.service;

import com.ecommerce.dto.admin.ProductAdminPageResponse;
import com.ecommerce.dto.admin.ProductAdminResponse;
import com.ecommerce.dto.admin.ProductRequest;
import com.ecommerce.entity.Category;
import com.ecommerce.entity.Product;
import com.ecommerce.exception.ApiException;
import com.ecommerce.repository.CategoryRepository;
import com.ecommerce.repository.ProductRepository;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductAdminService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductAdminService(ProductRepository productRepository, CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    @Transactional(readOnly = true)
    public ProductAdminPageResponse listAll(int page, int size) {
        Page<Product> products = productRepository.findAll(
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"))
        );

        return new ProductAdminPageResponse(
                products.getContent().stream().map(this::toResponse).toList(),
                products.getNumber(),
                products.getSize(),
                products.getTotalElements(),
                products.getTotalPages()
        );
    }

    @Transactional
    public ProductAdminResponse create(ProductRequest request) {
        Category category = findActiveCategory(request.categoryId());
        Product product = new Product(
                normalizeRequired(request.name()),
                normalizeRequired(request.description()),
                category,
                request.price(),
                request.stockQuantity(),
                normalizeRequired(request.imageUrl()),
                activeOrDefault(request.active())
        );

        return toResponse(productRepository.save(product));
    }

    @Transactional
    public ProductAdminResponse update(Long id, ProductRequest request) {
        Product product = findProduct(id);
        Category category = findActiveCategory(request.categoryId());

        product.setName(normalizeRequired(request.name()));
        product.setDescription(normalizeRequired(request.description()));
        product.setCategory(category);
        product.setPrice(request.price());
        product.setStockQuantity(request.stockQuantity());
        product.setImageUrl(normalizeRequired(request.imageUrl()));
        product.setActive(activeOrDefault(request.active()));

        return toResponse(product);
    }

    @Transactional
    public void deactivate(Long id) {
        findProduct(id).setActive(false);
    }

    private Product findProduct(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "PRODUCT_NOT_FOUND", "Product not found"));
    }

    private Category findActiveCategory(Long categoryId) {
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "CATEGORY_NOT_FOUND", "Category not found"));

        if (!category.isActive()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "CATEGORY_INACTIVE", "Product category must be active");
        }

        return category;
    }

    private ProductAdminResponse toResponse(Product product) {
        Category category = product.getCategory();
        return new ProductAdminResponse(
                product.getId(),
                product.getName(),
                product.getDescription(),
                category.getId(),
                category.getName(),
                product.getPrice(),
                product.getStockQuantity(),
                product.getImageUrl(),
                product.isActive(),
                product.getCreatedAt(),
                product.getUpdatedAt()
        );
    }

    private boolean activeOrDefault(Boolean active) {
        return active == null || active;
    }

    private String normalizeRequired(String value) {
        return value == null ? null : value.trim();
    }
}

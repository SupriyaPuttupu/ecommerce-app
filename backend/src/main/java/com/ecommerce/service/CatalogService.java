package com.ecommerce.service;

import com.ecommerce.dto.catalog.CategoryResponse;
import com.ecommerce.dto.catalog.ProductDetailResponse;
import com.ecommerce.dto.catalog.ProductPageResponse;
import com.ecommerce.dto.catalog.ProductSearchRequest;
import com.ecommerce.dto.catalog.ProductSummaryResponse;
import com.ecommerce.entity.Category;
import com.ecommerce.entity.Product;
import com.ecommerce.exception.ApiException;
import com.ecommerce.repository.CategoryRepository;
import com.ecommerce.repository.ProductRepository;
import jakarta.persistence.criteria.Predicate;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
public class CatalogService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public CatalogService(ProductRepository productRepository, CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    @Transactional(readOnly = true)
    public ProductPageResponse listProducts(ProductSearchRequest request) {
        validatePriceRange(request.minPrice(), request.maxPrice());

        Page<Product> page = productRepository.findAll(
                customerCatalogSpecification(request),
                PageRequest.of(request.page(), request.size(), Sort.by("name").ascending())
        );

        return new ProductPageResponse(
                page.getContent().stream().map(this::toSummaryResponse).toList(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages()
        );
    }

    @Transactional(readOnly = true)
    public ProductDetailResponse getProductDetail(Long id) {
        Product product = productRepository.findById(id)
                .filter(candidate -> candidate.isActive() && candidate.getCategory().isActive())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "PRODUCT_NOT_FOUND", "Product not found"));

        return toDetailResponse(product);
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> listCategories() {
        return categoryRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(this::toCategoryResponse)
                .toList();
    }

    private Specification<Product> customerCatalogSpecification(ProductSearchRequest request) {
        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();
            var category = root.join("category");

            predicates.add(criteriaBuilder.isTrue(root.get("active")));
            predicates.add(criteriaBuilder.isTrue(category.get("active")));

            String search = normalizeOptional(request.search());
            if (StringUtils.hasText(search)) {
                String pattern = "%" + search.toLowerCase() + "%";
                predicates.add(criteriaBuilder.or(
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("name")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("description")), pattern)
                ));
            }

            if (request.categoryId() != null) {
                predicates.add(criteriaBuilder.equal(category.get("id"), request.categoryId()));
            }

            if (request.minPrice() != null) {
                predicates.add(criteriaBuilder.greaterThanOrEqualTo(root.get("price"), request.minPrice()));
            }

            if (request.maxPrice() != null) {
                predicates.add(criteriaBuilder.lessThanOrEqualTo(root.get("price"), request.maxPrice()));
            }

            return criteriaBuilder.and(predicates.toArray(Predicate[]::new));
        };
    }

    private void validatePriceRange(BigDecimal minPrice, BigDecimal maxPrice) {
        if (minPrice != null && maxPrice != null && minPrice.compareTo(maxPrice) > 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_PRICE_RANGE", "Minimum price cannot exceed maximum price");
        }
    }

    private ProductSummaryResponse toSummaryResponse(Product product) {
        Category category = product.getCategory();
        return new ProductSummaryResponse(
                product.getId(),
                product.getName(),
                category.getId(),
                category.getName(),
                product.getPrice(),
                product.getStockQuantity(),
                product.getImageUrl()
        );
    }

    private ProductDetailResponse toDetailResponse(Product product) {
        return new ProductDetailResponse(
                product.getId(),
                product.getName(),
                product.getDescription(),
                toCategoryResponse(product.getCategory()),
                product.getPrice(),
                product.getStockQuantity(),
                product.getImageUrl(),
                product.isActive()
        );
    }

    private CategoryResponse toCategoryResponse(Category category) {
        return new CategoryResponse(category.getId(), category.getName(), category.getDescription());
    }

    private String normalizeOptional(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}

package com.ecommerce.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import com.ecommerce.dto.catalog.ProductPageResponse;
import com.ecommerce.dto.catalog.ProductSearchRequest;
import com.ecommerce.entity.Category;
import com.ecommerce.entity.Product;
import com.ecommerce.exception.ApiException;
import com.ecommerce.repository.CategoryRepository;
import com.ecommerce.repository.ProductRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;

@ExtendWith(MockitoExtension.class)
class CatalogServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CategoryRepository categoryRepository;

    private CatalogService catalogService;

    @BeforeEach
    void setUp() {
        catalogService = new CatalogService(productRepository, categoryRepository);
    }

    @Test
    void listProductsReturnsPagedActiveProducts() {
        Product product = product();
        when(productRepository.findAll(
                org.mockito.ArgumentMatchers.<Specification<Product>>any(),
                any(Pageable.class)
        )).thenReturn(
                new PageImpl<>(List.of(product), PageRequest.of(0, 20), 1)
        );

        ProductPageResponse response = catalogService.listProducts(
                new ProductSearchRequest(null, null, null, null, 0, 20)
        );

        assertThat(response.products()).hasSize(1);
        assertThat(response.products().get(0).name()).isEqualTo("Trail Shoe");
        assertThat(response.products().get(0).categoryName()).isEqualTo("Footwear");
    }

    @Test
    void listProductsRejectsInvalidPriceRange() {
        assertThatThrownBy(() -> catalogService.listProducts(
                new ProductSearchRequest(null, null, new BigDecimal("100.00"), new BigDecimal("10.00"), 0, 20)
        ))
                .isInstanceOf(ApiException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    void getProductDetailRejectsInactiveProducts() {
        Product product = product();
        product.setActive(false);
        when(productRepository.findById(7L)).thenReturn(Optional.of(product));

        assertThatThrownBy(() -> catalogService.getProductDetail(7L))
                .isInstanceOf(ApiException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.NOT_FOUND);
    }

    private Product product() {
        Category category = new Category("Footwear", "Shoes and boots", true);
        category.setId(2L);

        Product product = new Product(
                "Trail Shoe",
                "Stable running shoe",
                category,
                new BigDecimal("89.99"),
                12,
                "https://example.com/trail-shoe.jpg",
                true
        );
        product.setId(7L);
        return product;
    }
}

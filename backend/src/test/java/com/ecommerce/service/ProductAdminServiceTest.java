package com.ecommerce.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.ecommerce.dto.admin.ProductRequest;
import com.ecommerce.entity.Category;
import com.ecommerce.entity.Product;
import com.ecommerce.exception.ApiException;
import com.ecommerce.repository.CategoryRepository;
import com.ecommerce.repository.ProductRepository;
import java.math.BigDecimal;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

@ExtendWith(MockitoExtension.class)
class ProductAdminServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CategoryRepository categoryRepository;

    private ProductAdminService productAdminService;

    @BeforeEach
    void setUp() {
        productAdminService = new ProductAdminService(productRepository, categoryRepository);
    }

    @Test
    void createProductSavesProductWithActiveCategory() {
        Category category = category(true);
        when(categoryRepository.findById(2L)).thenReturn(Optional.of(category));
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> {
            Product product = invocation.getArgument(0);
            product.setId(7L);
            return product;
        });

        productAdminService.create(validProductRequest());

        ArgumentCaptor<Product> captor = ArgumentCaptor.forClass(Product.class);
        verify(productRepository).save(captor.capture());
        assertThat(captor.getValue().getName()).isEqualTo("Trail Shoe");
        assertThat(captor.getValue().getCategory().getId()).isEqualTo(2L);
        assertThat(captor.getValue().getStockQuantity()).isEqualTo(12);
    }

    @Test
    void createProductRejectsInactiveCategory() {
        when(categoryRepository.findById(2L)).thenReturn(Optional.of(category(false)));

        assertThatThrownBy(() -> productAdminService.create(validProductRequest()))
                .isInstanceOf(ApiException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    void deactivateProductSetsActiveFalse() {
        Product product = product(true);
        when(productRepository.findById(7L)).thenReturn(Optional.of(product));

        productAdminService.deactivate(7L);

        assertThat(product.isActive()).isFalse();
    }

    private ProductRequest validProductRequest() {
        return new ProductRequest(
                "Trail Shoe",
                "Stable running shoe",
                2L,
                new BigDecimal("89.99"),
                12,
                "https://example.com/trail-shoe.jpg",
                true
        );
    }

    private Category category(boolean active) {
        Category category = new Category("Footwear", "Shoes and boots", active);
        category.setId(2L);
        return category;
    }

    private Product product(boolean active) {
        return new Product(
                "Trail Shoe",
                "Stable running shoe",
                category(true),
                new BigDecimal("89.99"),
                12,
                "https://example.com/trail-shoe.jpg",
                active
        );
    }
}

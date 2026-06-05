package com.ecommerce.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.ecommerce.dto.admin.CategoryRequest;
import com.ecommerce.entity.Category;
import com.ecommerce.exception.ApiException;
import com.ecommerce.repository.CategoryRepository;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

@ExtendWith(MockitoExtension.class)
class CategoryAdminServiceTest {

    @Mock
    private CategoryRepository categoryRepository;

    private CategoryAdminService categoryAdminService;

    @BeforeEach
    void setUp() {
        categoryAdminService = new CategoryAdminService(categoryRepository);
    }

    @Test
    void createCategoryNormalizesInputAndSaves() {
        when(categoryRepository.existsByNameIgnoreCase("Footwear")).thenReturn(false);
        when(categoryRepository.save(any(Category.class))).thenAnswer(invocation -> {
            Category category = invocation.getArgument(0);
            category.setId(2L);
            return category;
        });

        categoryAdminService.create(new CategoryRequest(" Footwear ", " Shoes and boots ", true));

        ArgumentCaptor<Category> captor = ArgumentCaptor.forClass(Category.class);
        verify(categoryRepository).save(captor.capture());
        assertThat(captor.getValue().getName()).isEqualTo("Footwear");
        assertThat(captor.getValue().getDescription()).isEqualTo("Shoes and boots");
        assertThat(captor.getValue().isActive()).isTrue();
    }

    @Test
    void createCategoryRejectsDuplicateName() {
        when(categoryRepository.existsByNameIgnoreCase("Footwear")).thenReturn(true);

        assertThatThrownBy(() -> categoryAdminService.create(
                new CategoryRequest("Footwear", "Shoes and boots", true)
        ))
                .isInstanceOf(ApiException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.CONFLICT);
    }

    @Test
    void deactivateCategorySetsActiveFalse() {
        Category category = new Category("Footwear", "Shoes and boots", true);
        category.setId(2L);
        when(categoryRepository.findById(2L)).thenReturn(Optional.of(category));

        categoryAdminService.deactivate(2L);

        assertThat(category.isActive()).isFalse();
    }
}

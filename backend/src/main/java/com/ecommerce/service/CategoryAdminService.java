package com.ecommerce.service;

import com.ecommerce.dto.admin.CategoryAdminResponse;
import com.ecommerce.dto.admin.CategoryRequest;
import com.ecommerce.entity.Category;
import com.ecommerce.exception.ApiException;
import com.ecommerce.repository.CategoryRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
public class CategoryAdminService {

    private final CategoryRepository categoryRepository;

    public CategoryAdminService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoryAdminResponse> listAll() {
        return categoryRepository.findAllByOrderByNameAsc().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public CategoryAdminResponse create(CategoryRequest request) {
        String name = normalizeRequired(request.name());

        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new ApiException(HttpStatus.CONFLICT, "CATEGORY_ALREADY_EXISTS", "Category name already exists");
        }

        Category category = new Category(
                name,
                normalizeOptional(request.description()),
                activeOrDefault(request.active())
        );

        return toResponse(categoryRepository.save(category));
    }

    @Transactional
    public CategoryAdminResponse update(Long id, CategoryRequest request) {
        Category category = findCategory(id);
        String name = normalizeRequired(request.name());

        if (categoryRepository.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new ApiException(HttpStatus.CONFLICT, "CATEGORY_ALREADY_EXISTS", "Category name already exists");
        }

        category.setName(name);
        category.setDescription(normalizeOptional(request.description()));
        category.setActive(activeOrDefault(request.active()));

        return toResponse(category);
    }

    @Transactional
    public void deactivate(Long id) {
        findCategory(id).setActive(false);
    }

    private Category findCategory(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "CATEGORY_NOT_FOUND", "Category not found"));
    }

    private CategoryAdminResponse toResponse(Category category) {
        return new CategoryAdminResponse(
                category.getId(),
                category.getName(),
                category.getDescription(),
                category.isActive(),
                category.getCreatedAt(),
                category.getUpdatedAt()
        );
    }

    private boolean activeOrDefault(Boolean active) {
        return active == null || active;
    }

    private String normalizeRequired(String value) {
        return value == null ? null : value.trim();
    }

    private String normalizeOptional(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}

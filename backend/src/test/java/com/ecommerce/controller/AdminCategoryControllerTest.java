package com.ecommerce.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.ecommerce.dto.admin.CategoryAdminResponse;
import com.ecommerce.dto.admin.CategoryRequest;
import com.ecommerce.exception.ApiException;
import com.ecommerce.exception.GlobalExceptionHandler;
import com.ecommerce.service.CategoryAdminService;
import com.ecommerce.service.JwtService;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(AdminCategoryController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import(GlobalExceptionHandler.class)
class AdminCategoryControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private CategoryAdminService categoryAdminService;

    @MockBean
    private JwtService jwtService;

    @Test
    void createCategoryReturnsCreatedCategory() throws Exception {
        CategoryAdminResponse response = categoryResponse();
        when(categoryAdminService.create(any(CategoryRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/admin/categories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new CategoryRequest("Footwear", "Shoes and boots", true)
                        )))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(2))
                .andExpect(jsonPath("$.name").value("Footwear"))
                .andExpect(jsonPath("$.active").value(true));

        verify(categoryAdminService).create(any(CategoryRequest.class));
    }

    @Test
    void createCategoryRejectsInvalidInput() throws Exception {
        mockMvc.perform(post("/api/admin/categories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new CategoryRequest("", "Description", true)
                        )))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));

        verifyNoInteractions(categoryAdminService);
    }

    @Test
    void createCategoryReturnsConflictForDuplicateName() throws Exception {
        when(categoryAdminService.create(any(CategoryRequest.class))).thenThrow(
                new ApiException(HttpStatus.CONFLICT, "CATEGORY_ALREADY_EXISTS", "Category name already exists")
        );

        mockMvc.perform(post("/api/admin/categories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new CategoryRequest("Footwear", "Shoes and boots", true)
                        )))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("CATEGORY_ALREADY_EXISTS"));
    }

    @Test
    void updateCategoryReturnsUpdatedCategory() throws Exception {
        when(categoryAdminService.update(eq(2L), any(CategoryRequest.class))).thenReturn(categoryResponse());

        mockMvc.perform(put("/api/admin/categories/2")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new CategoryRequest("Footwear", "Shoes and boots", true)
                        )))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(2));

        verify(categoryAdminService).update(eq(2L), any(CategoryRequest.class));
    }

    @Test
    void deactivateCategoryReturnsNoContent() throws Exception {
        mockMvc.perform(delete("/api/admin/categories/2"))
                .andExpect(status().isNoContent());

        verify(categoryAdminService).deactivate(2L);
    }

    @Test
    void listCategoriesReturnsAdminFields() throws Exception {
        when(categoryAdminService.listAll()).thenReturn(List.of(categoryResponse()));

        mockMvc.perform(get("/api/admin/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(2))
                .andExpect(jsonPath("$[0].active").value(true))
                .andExpect(jsonPath("$[0].createdAt").exists());
    }

    private CategoryAdminResponse categoryResponse() {
        Instant now = Instant.parse("2026-06-05T00:00:00Z");
        return new CategoryAdminResponse(2L, "Footwear", "Shoes and boots", true, now, now);
    }
}

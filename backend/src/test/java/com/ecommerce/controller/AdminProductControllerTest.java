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

import com.ecommerce.dto.admin.ProductAdminPageResponse;
import com.ecommerce.dto.admin.ProductAdminResponse;
import com.ecommerce.dto.admin.ProductRequest;
import com.ecommerce.exception.GlobalExceptionHandler;
import com.ecommerce.service.JwtService;
import com.ecommerce.service.ProductAdminService;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(AdminProductController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import(GlobalExceptionHandler.class)
class AdminProductControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private ProductAdminService productAdminService;

    @MockBean
    private JwtService jwtService;

    @Test
    void createProductReturnsCreatedProduct() throws Exception {
        when(productAdminService.create(any(ProductRequest.class))).thenReturn(productResponse());

        mockMvc.perform(post("/api/admin/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validProductRequest())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(7))
                .andExpect(jsonPath("$.name").value("Trail Shoe"))
                .andExpect(jsonPath("$.categoryName").value("Footwear"))
                .andExpect(jsonPath("$.price").value(89.99))
                .andExpect(jsonPath("$.active").value(true));

        verify(productAdminService).create(any(ProductRequest.class));
    }

    @Test
    void createProductRejectsInvalidInput() throws Exception {
        ProductRequest request = new ProductRequest(
                "",
                "Description",
                2L,
                new BigDecimal("-1.00"),
                -1,
                "https://example.com/trail-shoe.jpg",
                true
        );

        mockMvc.perform(post("/api/admin/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.details.name").exists())
                .andExpect(jsonPath("$.details.price").exists())
                .andExpect(jsonPath("$.details.stockQuantity").exists());

        verifyNoInteractions(productAdminService);
    }

    @Test
    void updateProductReturnsUpdatedProduct() throws Exception {
        when(productAdminService.update(eq(7L), any(ProductRequest.class))).thenReturn(productResponse());

        mockMvc.perform(put("/api/admin/products/7")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validProductRequest())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(7));

        verify(productAdminService).update(eq(7L), any(ProductRequest.class));
    }

    @Test
    void deactivateProductReturnsNoContent() throws Exception {
        mockMvc.perform(delete("/api/admin/products/7"))
                .andExpect(status().isNoContent());

        verify(productAdminService).deactivate(7L);
    }

    @Test
    void listProductsReturnsAdminPageIncludingInactive() throws Exception {
        when(productAdminService.listAll(0, 20)).thenReturn(new ProductAdminPageResponse(
                List.of(productResponse()),
                0,
                20,
                1L,
                1
        ));

        mockMvc.perform(get("/api/admin/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.products[0].id").value(7))
                .andExpect(jsonPath("$.products[0].active").value(true))
                .andExpect(jsonPath("$.totalElements").value(1));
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

    private ProductAdminResponse productResponse() {
        Instant now = Instant.parse("2026-06-05T00:00:00Z");
        return new ProductAdminResponse(
                7L,
                "Trail Shoe",
                "Stable running shoe",
                2L,
                "Footwear",
                new BigDecimal("89.99"),
                12,
                "https://example.com/trail-shoe.jpg",
                true,
                now,
                now
        );
    }
}

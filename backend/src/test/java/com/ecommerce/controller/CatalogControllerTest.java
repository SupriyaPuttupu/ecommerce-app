package com.ecommerce.controller;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.ecommerce.dto.catalog.CategoryResponse;
import com.ecommerce.dto.catalog.ProductDetailResponse;
import com.ecommerce.dto.catalog.ProductPageResponse;
import com.ecommerce.dto.catalog.ProductSearchRequest;
import com.ecommerce.dto.catalog.ProductSummaryResponse;
import com.ecommerce.exception.GlobalExceptionHandler;
import com.ecommerce.service.CatalogService;
import com.ecommerce.service.JwtService;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(CatalogController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import(GlobalExceptionHandler.class)
class CatalogControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private CatalogService catalogService;

    @MockBean
    private JwtService jwtService;

    @Test
    void listProductsAppliesSearchFiltersAndPagination() throws Exception {
        ProductSearchRequest request = new ProductSearchRequest(
                "shoe",
                2L,
                new BigDecimal("10.00"),
                new BigDecimal("150.00"),
                1,
                5
        );
        when(catalogService.listProducts(eq(request))).thenReturn(new ProductPageResponse(
                List.of(new ProductSummaryResponse(
                        7L,
                        "Trail Shoe",
                        2L,
                        "Footwear",
                        new BigDecimal("89.99"),
                        12,
                        "https://example.com/trail-shoe.jpg"
                )),
                1,
                5,
                1L,
                1
        ));

        mockMvc.perform(get("/api/catalog/products")
                        .param("search", "shoe")
                        .param("categoryId", "2")
                        .param("minPrice", "10.00")
                        .param("maxPrice", "150.00")
                        .param("page", "1")
                        .param("size", "5")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.products[0].id").value(7))
                .andExpect(jsonPath("$.products[0].name").value("Trail Shoe"))
                .andExpect(jsonPath("$.products[0].categoryName").value("Footwear"))
                .andExpect(jsonPath("$.products[0].price").value(89.99))
                .andExpect(jsonPath("$.products[0].stockQuantity").value(12))
                .andExpect(jsonPath("$.page").value(1))
                .andExpect(jsonPath("$.size").value(5))
                .andExpect(jsonPath("$.totalElements").value(1));

        verify(catalogService).listProducts(request);
    }

    @Test
    void listProductsRejectsInvalidPagination() throws Exception {
        mockMvc.perform(get("/api/catalog/products")
                        .param("page", "-1")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));

        verifyNoInteractions(catalogService);
    }

    @Test
    void getProductDetailReturnsCustomerProductFields() throws Exception {
        when(catalogService.getProductDetail(7L)).thenReturn(new ProductDetailResponse(
                7L,
                "Trail Shoe",
                "Stable running shoe",
                new CategoryResponse(2L, "Footwear", "Shoes and boots"),
                new BigDecimal("89.99"),
                12,
                "https://example.com/trail-shoe.jpg",
                true
        ));

        mockMvc.perform(get("/api/catalog/products/7")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(7))
                .andExpect(jsonPath("$.description").value("Stable running shoe"))
                .andExpect(jsonPath("$.category.name").value("Footwear"))
                .andExpect(jsonPath("$.active").value(true));
    }

    @Test
    void listCategoriesReturnsActiveFilterOptions() throws Exception {
        when(catalogService.listCategories()).thenReturn(List.of(
                new CategoryResponse(2L, "Footwear", "Shoes and boots")
        ));

        mockMvc.perform(get("/api/catalog/categories")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(2))
                .andExpect(jsonPath("$[0].name").value("Footwear"));
    }
}

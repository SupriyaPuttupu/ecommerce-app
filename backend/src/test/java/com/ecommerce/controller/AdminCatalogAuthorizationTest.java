package com.ecommerce.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import com.ecommerce.dto.admin.CategoryAdminResponse;
import com.ecommerce.dto.admin.CategoryRequest;
import com.ecommerce.dto.catalog.ProductPageResponse;
import com.ecommerce.entity.User;
import com.ecommerce.entity.UserRole;
import com.ecommerce.service.CatalogService;
import com.ecommerce.service.CategoryAdminService;
import com.ecommerce.service.JwtService;
import com.ecommerce.service.ProductAdminService;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class AdminCatalogAuthorizationTest {

    @LocalServerPort
    private int port;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private TestRestTemplate restTemplate;

    @MockBean
    private CatalogService catalogService;

    @MockBean
    private CategoryAdminService categoryAdminService;

    @MockBean
    private ProductAdminService productAdminService;

    @Test
    void adminCatalogRequiresAuthentication() {
        ResponseEntity<String> response = restTemplate.getForEntity(url("/api/admin/categories"), String.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(response.getBody()).contains("UNAUTHENTICATED");
    }

    @Test
    void adminCategoryCreateRejectsCustomerRole() {
        ResponseEntity<String> response = restTemplate.exchange(
                url("/api/admin/categories"),
                HttpMethod.POST,
                withBearerToken(UserRole.CUSTOMER, Map.of(
                        "name", "Footwear",
                        "description", "Shoes and boots",
                        "active", true
                )),
                String.class
        );

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(response.getBody()).contains("FORBIDDEN");
    }

    @Test
    void adminCategoryCreateAllowsAdminRole() {
        Instant now = Instant.parse("2026-06-05T00:00:00Z");
        when(categoryAdminService.create(any(CategoryRequest.class))).thenReturn(
                new CategoryAdminResponse(2L, "Footwear", "Shoes and boots", true, now, now)
        );

        ResponseEntity<String> response = restTemplate.exchange(
                url("/api/admin/categories"),
                HttpMethod.POST,
                withBearerToken(UserRole.ADMIN, Map.of(
                        "name", "Footwear",
                        "description", "Shoes and boots",
                        "active", true
                )),
                String.class
        );

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(response.getBody()).contains("Footwear");
    }

    @Test
    void customerCatalogRejectsAdminRoleAndAllowsCustomerRole() {
        when(catalogService.listProducts(any())).thenReturn(
                new ProductPageResponse(List.of(), 0, 20, 0L, 0)
        );

        ResponseEntity<String> adminResponse = restTemplate.exchange(
                url("/api/catalog/products"),
                HttpMethod.GET,
                withBearerToken(UserRole.ADMIN),
                String.class
        );

        ResponseEntity<String> customerResponse = restTemplate.exchange(
                url("/api/catalog/products"),
                HttpMethod.GET,
                withBearerToken(UserRole.CUSTOMER),
                String.class
        );

        assertThat(adminResponse.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(customerResponse.getStatusCode()).isEqualTo(HttpStatus.OK);
    }

    private HttpEntity<Void> withBearerToken(UserRole role) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(jwtService.generateToken(user(role)));
        return new HttpEntity<>(headers);
    }

    private HttpEntity<Map<String, Object>> withBearerToken(UserRole role, Map<String, Object> body) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(jwtService.generateToken(user(role)));
        return new HttpEntity<>(body, headers);
    }

    private User user(UserRole role) {
        User user = new User(role.name().toLowerCase() + "@example.com", role.name().toLowerCase(), "hash", role);
        user.setId(role == UserRole.ADMIN ? 2L : 1L);
        return user;
    }

    private String url(String path) {
        return "http://localhost:" + port + path;
    }
}

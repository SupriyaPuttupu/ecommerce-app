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

import com.ecommerce.dto.cart.AddCartItemRequest;
import com.ecommerce.dto.cart.CartItemResponse;
import com.ecommerce.dto.cart.CartResponse;
import com.ecommerce.dto.cart.UpdateCartItemRequest;
import com.ecommerce.entity.UserRole;
import com.ecommerce.exception.ApiException;
import com.ecommerce.exception.GlobalExceptionHandler;
import com.ecommerce.security.AuthenticatedUser;
import com.ecommerce.service.CartService;
import com.ecommerce.service.JwtService;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(CartController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import(GlobalExceptionHandler.class)
class CartControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private CartService cartService;

    @MockBean
    private JwtService jwtService;

    @BeforeEach
    void setUpSecurityContext() {
        SecurityContextHolder.getContext().setAuthentication(customerAuthentication());
    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void getActiveCartReturnsCurrentCustomerCart() throws Exception {
        when(cartService.getActiveCart(1L)).thenReturn(cartResponse(2, new BigDecimal("179.98")));

        mockMvc.perform(get("/api/cart")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(11))
                .andExpect(jsonPath("$.customerId").value(1))
                .andExpect(jsonPath("$.items[0].productId").value(7))
                .andExpect(jsonPath("$.items[0].quantity").value(2))
                .andExpect(jsonPath("$.items[0].lineTotal").value(179.98))
                .andExpect(jsonPath("$.totalAmount").value(179.98));

        verify(cartService).getActiveCart(1L);
    }

    @Test
    void addItemReturnsUpdatedCart() throws Exception {
        when(cartService.addItem(eq(1L), any(AddCartItemRequest.class)))
                .thenReturn(cartResponse(2, new BigDecimal("179.98")));

        mockMvc.perform(post("/api/cart/items")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new AddCartItemRequest(7L, 2))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].quantity").value(2));

        verify(cartService).addItem(eq(1L), any(AddCartItemRequest.class));
    }

    @Test
    void addItemRejectsInvalidQuantity() throws Exception {
        mockMvc.perform(post("/api/cart/items")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new AddCartItemRequest(7L, 0))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));

        verifyNoInteractions(cartService);
    }

    @Test
    void addItemReturnsConflictWhenStockIsTooLow() throws Exception {
        when(cartService.addItem(eq(1L), any(AddCartItemRequest.class))).thenThrow(
                new ApiException(HttpStatus.CONFLICT, "INSUFFICIENT_STOCK", "Requested quantity exceeds available stock")
        );

        mockMvc.perform(post("/api/cart/items")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new AddCartItemRequest(7L, 99))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("INSUFFICIENT_STOCK"));
    }

    @Test
    void updateItemReturnsUpdatedCart() throws Exception {
        when(cartService.updateItem(eq(1L), eq(21L), any(UpdateCartItemRequest.class)))
                .thenReturn(cartResponse(1, new BigDecimal("89.99")));

        mockMvc.perform(put("/api/cart/items/21")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new UpdateCartItemRequest(1))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].quantity").value(1))
                .andExpect(jsonPath("$.totalAmount").value(89.99));
    }

    @Test
    void removeItemReturnsUpdatedCart() throws Exception {
        when(cartService.removeItem(1L, 21L)).thenReturn(new CartResponse(11L, 1L, List.of(), BigDecimal.ZERO));

        mockMvc.perform(delete("/api/cart/items/21")
                )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items").isArray())
                .andExpect(jsonPath("$.totalAmount").value(0));
    }

    private CartResponse cartResponse(int quantity, BigDecimal totalAmount) {
        return new CartResponse(
                11L,
                1L,
                List.of(new CartItemResponse(
                        21L,
                        7L,
                        "Trail Shoe",
                        new BigDecimal("89.99"),
                        quantity,
                        totalAmount,
                        12,
                        "https://example.com/trail-shoe.jpg"
                )),
                totalAmount
        );
    }

    private UsernamePasswordAuthenticationToken customerAuthentication() {
        AuthenticatedUser user = new AuthenticatedUser(1L, "customer@example.com", UserRole.CUSTOMER);
        return new UsernamePasswordAuthenticationToken(user, null, user.authorities());
    }
}

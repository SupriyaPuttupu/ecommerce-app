package com.ecommerce.controller;

import com.ecommerce.dto.cart.CartResponse;
import com.ecommerce.dto.order.OrderResponse;
import com.ecommerce.security.AuthenticatedUser;
import com.ecommerce.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
@Tag(name = "Customer Orders")
@SecurityRequirement(name = "bearerAuth")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create an order from the current customer's active cart")
    public OrderResponse createOrder(@AuthenticationPrincipal AuthenticatedUser user) {
        return orderService.createOrderFromCart(user.id());
    }

    @GetMapping
    @Operation(summary = "List the current customer's order history")
    public List<OrderResponse> listOrders(@AuthenticationPrincipal AuthenticatedUser user) {
        return orderService.listCustomerOrders(user.id());
    }

    @PostMapping("/{orderId}/cancel")
    @Operation(summary = "Cancel a pending order owned by the current customer")
    public OrderResponse cancelOrder(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable Long orderId
    ) {
        return orderService.cancelOrder(user.id(), orderId);
    }

    @PostMapping("/{orderId}/move-back-to-cart")
    @Operation(summary = "Move pending order items back to the current customer's active cart")
    public CartResponse moveBackToCart(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable Long orderId
    ) {
        return orderService.moveOrderItemsBackToCart(user.id(), orderId);
    }
}

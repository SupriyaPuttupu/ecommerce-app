package com.ecommerce.service;

import com.ecommerce.dto.order.OrderItemResponse;
import com.ecommerce.dto.order.OrderResponse;
import com.ecommerce.entity.Cart;
import com.ecommerce.entity.CartItem;
import com.ecommerce.entity.Order;
import com.ecommerce.entity.OrderItem;
import com.ecommerce.entity.Product;
import com.ecommerce.exception.ApiException;
import com.ecommerce.repository.CartRepository;
import com.ecommerce.repository.OrderRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {

    private final CartRepository cartRepository;
    private final OrderRepository orderRepository;

    public OrderService(CartRepository cartRepository, OrderRepository orderRepository) {
        this.cartRepository = cartRepository;
        this.orderRepository = orderRepository;
    }

    @Transactional
    public OrderResponse createOrderFromCart(Long customerId) {
        Cart cart = cartRepository.findByCustomerIdAndActiveTrue(customerId)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "EMPTY_CART", "Cart is empty"));

        if (cart.getItems().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "EMPTY_CART", "Cart is empty");
        }

        cart.getItems().forEach(this::validateCartItem);

        Order order = new Order(cart.getCustomer(), cart.totalAmount());
        cart.getItems().forEach(order::addItemFromCartItem);
        cart.setActive(false);

        return toResponse(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> listCustomerOrders(Long customerId) {
        return orderRepository.findByCustomerIdOrderByCreatedAtDesc(customerId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private void validateCartItem(CartItem item) {
        Product product = item.getProduct();

        if (!product.isActive() || !product.getCategory().isActive()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "PRODUCT_UNAVAILABLE", "Product is not available");
        }

        if (item.getQuantity() > product.getStockQuantity()) {
            throw new ApiException(HttpStatus.CONFLICT, "INSUFFICIENT_STOCK", "Requested quantity exceeds available stock");
        }
    }

    private OrderResponse toResponse(Order order) {
        return new OrderResponse(
                order.getId(),
                order.getCustomer().getId(),
                order.getStatus(),
                order.getPaymentStatus(),
                order.getTotalAmount(),
                order.getItems().stream()
                        .map(this::toItemResponse)
                        .toList(),
                order.getCreatedAt()
        );
    }

    private OrderItemResponse toItemResponse(OrderItem item) {
        return new OrderItemResponse(
                item.getId(),
                item.getProductId(),
                item.getProductName(),
                item.getCategoryName(),
                item.getUnitPrice(),
                item.getQuantity(),
                item.getLineTotal(),
                item.getImageUrl()
        );
    }
}

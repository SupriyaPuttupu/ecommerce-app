package com.ecommerce.service;

import com.ecommerce.dto.cart.CartItemResponse;
import com.ecommerce.dto.cart.CartResponse;
import com.ecommerce.dto.order.OrderItemResponse;
import com.ecommerce.dto.order.OrderResponse;
import com.ecommerce.entity.Cart;
import com.ecommerce.entity.CartItem;
import com.ecommerce.entity.Order;
import com.ecommerce.entity.OrderItem;
import com.ecommerce.entity.OrderStatus;
import com.ecommerce.entity.Product;
import com.ecommerce.exception.ApiException;
import com.ecommerce.repository.CartRepository;
import com.ecommerce.repository.OrderRepository;
import com.ecommerce.repository.ProductRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {

    private final CartRepository cartRepository;
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    public OrderService(
            CartRepository cartRepository,
            OrderRepository orderRepository,
            ProductRepository productRepository
    ) {
        this.cartRepository = cartRepository;
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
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

    @Transactional
    public OrderResponse cancelOrder(Long customerId, Long orderId) {
        Order order = findOwnedOrder(customerId, orderId);
        validatePendingOrder(order);

        order.cancel();
        return toResponse(order);
    }

    @Transactional
    public CartResponse moveOrderItemsBackToCart(Long customerId, Long orderId) {
        Order order = findOwnedOrder(customerId, orderId);
        validatePendingOrder(order);

        Cart cart = cartRepository.findByCustomerIdAndActiveTrue(customerId)
                .orElseGet(() -> cartRepository.save(new Cart(order.getCustomer())));

        order.getItems().forEach(item -> moveItemToCart(cart, item));
        order.cancel();

        return toCartResponse(cart);
    }

    private Order findOwnedOrder(Long customerId, Long orderId) {
        return orderRepository.findByIdAndCustomerId(orderId, customerId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "ORDER_NOT_FOUND", "Order not found"));
    }

    private void validatePendingOrder(Order order) {
        if (!order.isPendingPayment()) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "ORDER_NOT_PENDING",
                    "Only pending orders can be changed"
            );
        }
    }

    private void moveItemToCart(Cart cart, OrderItem orderItem) {
        Product product = productRepository.findById(orderItem.getProductId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "PRODUCT_NOT_FOUND", "Product not found"));

        validatePurchasable(product);

        CartItem cartItem = cart.findItemByProductId(product.getId())
                .orElseGet(() -> {
                    CartItem newItem = new CartItem(cart, product, 0);
                    cart.addItem(newItem);
                    return newItem;
                });

        int newQuantity = cartItem.getQuantity() + orderItem.getQuantity();
        validateStock(product, newQuantity);
        cartItem.setQuantity(newQuantity);
    }

    private void validateCartItem(CartItem item) {
        Product product = item.getProduct();

        validatePurchasable(product);

        if (item.getQuantity() > product.getStockQuantity()) {
            throw new ApiException(HttpStatus.CONFLICT, "INSUFFICIENT_STOCK", "Requested quantity exceeds available stock");
        }
    }

    private void validatePurchasable(Product product) {
        if (!product.isActive() || !product.getCategory().isActive()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "PRODUCT_UNAVAILABLE", "Product is not available");
        }
    }

    private void validateStock(Product product, int quantity) {
        if (quantity > product.getStockQuantity()) {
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

    private CartResponse toCartResponse(Cart cart) {
        return new CartResponse(
                cart.getId(),
                cart.getCustomer().getId(),
                cart.getItems().stream()
                        .map(this::toCartItemResponse)
                        .toList(),
                cart.totalAmount()
        );
    }

    private CartItemResponse toCartItemResponse(CartItem item) {
        Product product = item.getProduct();
        return new CartItemResponse(
                item.getId(),
                product.getId(),
                product.getName(),
                product.getPrice(),
                item.getQuantity(),
                item.lineTotal(),
                product.getStockQuantity(),
                product.getImageUrl()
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

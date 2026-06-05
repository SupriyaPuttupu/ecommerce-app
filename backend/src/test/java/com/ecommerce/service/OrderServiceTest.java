package com.ecommerce.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.ecommerce.dto.order.OrderResponse;
import com.ecommerce.entity.Cart;
import com.ecommerce.entity.CartItem;
import com.ecommerce.entity.Category;
import com.ecommerce.entity.Order;
import com.ecommerce.entity.OrderStatus;
import com.ecommerce.entity.PaymentStatus;
import com.ecommerce.entity.Product;
import com.ecommerce.entity.User;
import com.ecommerce.entity.UserRole;
import com.ecommerce.exception.ApiException;
import com.ecommerce.repository.CartRepository;
import com.ecommerce.repository.OrderRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private CartRepository cartRepository;

    @Mock
    private OrderRepository orderRepository;

    private OrderService orderService;

    @BeforeEach
    void setUp() {
        orderService = new OrderService(cartRepository, orderRepository);
    }

    @Test
    void createOrderFromCartStoresSnapshotsAndLeavesStockUnchanged() {
        Cart cart = cartWithItem(product(true, 5), 2);
        when(cartRepository.findByCustomerIdAndActiveTrue(1L)).thenReturn(Optional.of(cart));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> {
            Order order = invocation.getArgument(0);
            order.setId(101L);
            order.getItems().get(0).setId(201L);
            return order;
        });

        OrderResponse response = orderService.createOrderFromCart(1L);

        ArgumentCaptor<Order> orderCaptor = ArgumentCaptor.forClass(Order.class);
        verify(orderRepository).save(orderCaptor.capture());

        Order savedOrder = orderCaptor.getValue();
        assertThat(savedOrder.getCustomer().getId()).isEqualTo(1L);
        assertThat(savedOrder.getStatus()).isEqualTo(OrderStatus.PENDING_PAYMENT);
        assertThat(savedOrder.getPaymentStatus()).isEqualTo(PaymentStatus.PENDING);
        assertThat(savedOrder.getItems()).hasSize(1);
        assertThat(savedOrder.getItems().get(0).getProductName()).isEqualTo("Trail Shoe");
        assertThat(savedOrder.getItems().get(0).getUnitPrice()).isEqualByComparingTo("89.99");
        assertThat(savedOrder.getItems().get(0).getLineTotal()).isEqualByComparingTo("179.98");
        assertThat(cart.isActive()).isFalse();
        assertThat(cart.getItems().get(0).getProduct().getStockQuantity()).isEqualTo(5);
        assertThat(response.totalAmount()).isEqualByComparingTo("179.98");
    }

    @Test
    void createOrderRejectsEmptyCart() {
        Cart cart = new Cart(customer());
        cart.setId(11L);
        when(cartRepository.findByCustomerIdAndActiveTrue(1L)).thenReturn(Optional.of(cart));

        assertThatThrownBy(() -> orderService.createOrderFromCart(1L))
                .isInstanceOf(ApiException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    void createOrderRevalidatesInactiveProduct() {
        when(cartRepository.findByCustomerIdAndActiveTrue(1L))
                .thenReturn(Optional.of(cartWithItem(product(false, 5), 1)));

        assertThatThrownBy(() -> orderService.createOrderFromCart(1L))
                .isInstanceOf(ApiException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    void createOrderRevalidatesAvailableStock() {
        when(cartRepository.findByCustomerIdAndActiveTrue(1L))
                .thenReturn(Optional.of(cartWithItem(product(true, 1), 2)));

        assertThatThrownBy(() -> orderService.createOrderFromCart(1L))
                .isInstanceOf(ApiException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.CONFLICT);
    }

    @Test
    void listCustomerOrdersMapsOnlyRepositoryResultsForCustomer() {
        Order order = new Order(customer(), new BigDecimal("179.98"));
        order.setId(101L);
        order.addItemFromCartItem(cartItem(product(true, 5), 2));

        when(orderRepository.findByCustomerIdOrderByCreatedAtDesc(1L)).thenReturn(List.of(order));

        List<OrderResponse> response = orderService.listCustomerOrders(1L);

        assertThat(response).hasSize(1);
        assertThat(response.get(0).customerId()).isEqualTo(1L);
        verify(orderRepository).findByCustomerIdOrderByCreatedAtDesc(1L);
    }

    private Cart cartWithItem(Product product, int quantity) {
        Cart cart = new Cart(customer());
        cart.setId(11L);
        cart.addItem(cartItem(product, quantity));
        return cart;
    }

    private CartItem cartItem(Product product, int quantity) {
        CartItem item = new CartItem(null, product, quantity);
        item.setId(21L);
        return item;
    }

    private User customer() {
        User user = new User("customer@example.com", "customer", "hash", UserRole.CUSTOMER);
        user.setId(1L);
        return user;
    }

    private Product product(boolean active, int stockQuantity) {
        Category category = new Category("Footwear", "Shoes and boots", true);
        category.setId(2L);

        Product product = new Product(
                "Trail Shoe",
                "Stable running shoe",
                category,
                new BigDecimal("89.99"),
                stockQuantity,
                "https://example.com/trail-shoe.jpg",
                active
        );
        product.setId(7L);
        return product;
    }
}

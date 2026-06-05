package com.ecommerce.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.ecommerce.dto.payment.MockPaymentRequest;
import com.ecommerce.dto.payment.PaymentResponse;
import com.ecommerce.entity.Category;
import com.ecommerce.entity.Order;
import com.ecommerce.entity.OrderStatus;
import com.ecommerce.entity.PaymentStatus;
import com.ecommerce.entity.PaymentTransaction;
import com.ecommerce.entity.Product;
import com.ecommerce.entity.User;
import com.ecommerce.entity.UserRole;
import com.ecommerce.exception.ApiException;
import com.ecommerce.repository.OrderRepository;
import com.ecommerce.repository.PaymentTransactionRepository;
import com.ecommerce.repository.ProductRepository;
import java.math.BigDecimal;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

@ExtendWith(MockitoExtension.class)
class PaymentServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private PaymentTransactionRepository paymentTransactionRepository;

    @Mock
    private ProductRepository productRepository;

    private PaymentService paymentService;

    @BeforeEach
    void setUp() {
        paymentService = new PaymentService(orderRepository, paymentTransactionRepository, productRepository);
    }

    @Test
    void successfulPaymentStoresTransactionMarksPaidAndReducesStock() {
        Product product = product(5);
        Order order = pendingOrder(product);

        when(orderRepository.findByIdAndCustomerId(101L, 1L)).thenReturn(Optional.of(order));
        when(productRepository.findById(7L)).thenReturn(Optional.of(product));
        when(paymentTransactionRepository.save(any(PaymentTransaction.class))).thenAnswer(invocation -> {
            PaymentTransaction transaction = invocation.getArgument(0);
            transaction.setId(501L);
            return transaction;
        });

        PaymentResponse response = paymentService.processMockPayment(1L, new MockPaymentRequest(101L, true, null));

        ArgumentCaptor<PaymentTransaction> transactionCaptor = ArgumentCaptor.forClass(PaymentTransaction.class);
        verify(paymentTransactionRepository).save(transactionCaptor.capture());

        assertThat(order.getStatus()).isEqualTo(OrderStatus.PAID);
        assertThat(order.getPaymentStatus()).isEqualTo(PaymentStatus.PAID);
        assertThat(product.getStockQuantity()).isEqualTo(3);
        assertThat(transactionCaptor.getValue().getTransactionId()).startsWith("MOCK-");
        assertThat(transactionCaptor.getValue().getStatus()).isEqualTo(PaymentStatus.PAID);
        assertThat(response.paymentStatus()).isEqualTo(PaymentStatus.PAID);
        assertThat(response.transactionId()).startsWith("MOCK-");
    }

    @Test
    void failedPaymentStoresTransactionAndLeavesStockUnchanged() {
        Product product = product(5);
        Order order = pendingOrder(product);

        when(orderRepository.findByIdAndCustomerId(101L, 1L)).thenReturn(Optional.of(order));
        when(paymentTransactionRepository.save(any(PaymentTransaction.class))).thenAnswer(invocation -> {
            PaymentTransaction transaction = invocation.getArgument(0);
            transaction.setId(502L);
            return transaction;
        });

        PaymentResponse response = paymentService.processMockPayment(
                1L,
                new MockPaymentRequest(101L, false, "Card declined by mock gateway")
        );

        assertThat(order.getStatus()).isEqualTo(OrderStatus.PENDING_PAYMENT);
        assertThat(order.getPaymentStatus()).isEqualTo(PaymentStatus.FAILED);
        assertThat(product.getStockQuantity()).isEqualTo(5);
        assertThat(response.paymentStatus()).isEqualTo(PaymentStatus.FAILED);
        assertThat(response.failureReason()).isEqualTo("Card declined by mock gateway");
    }

    @Test
    void paymentCanSucceedAfterPriorFailure() {
        Product product = product(5);
        Order order = pendingOrder(product);
        order.markPaymentFailed();

        when(orderRepository.findByIdAndCustomerId(101L, 1L)).thenReturn(Optional.of(order));
        when(productRepository.findById(7L)).thenReturn(Optional.of(product));
        when(paymentTransactionRepository.save(any(PaymentTransaction.class))).thenAnswer(invocation -> invocation.getArgument(0));

        PaymentResponse response = paymentService.processMockPayment(1L, new MockPaymentRequest(101L, true, null));

        assertThat(order.getStatus()).isEqualTo(OrderStatus.PAID);
        assertThat(order.getPaymentStatus()).isEqualTo(PaymentStatus.PAID);
        assertThat(product.getStockQuantity()).isEqualTo(3);
        assertThat(response.paymentStatus()).isEqualTo(PaymentStatus.PAID);
    }

    @Test
    void successfulPaymentRejectsInsufficientStockWithoutGoingNegative() {
        Product product = product(1);
        Order order = pendingOrder(product);

        when(orderRepository.findByIdAndCustomerId(101L, 1L)).thenReturn(Optional.of(order));
        when(productRepository.findById(7L)).thenReturn(Optional.of(product));

        assertThatThrownBy(() -> paymentService.processMockPayment(1L, new MockPaymentRequest(101L, true, null)))
                .isInstanceOf(ApiException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.CONFLICT);
        assertThat(product.getStockQuantity()).isEqualTo(1);
    }

    private Order pendingOrder(Product product) {
        Order order = new Order(customer(), new BigDecimal("179.98"));
        order.setId(101L);
        order.addItemSnapshot(
                product.getId(),
                product.getName(),
                product.getCategory().getName(),
                product.getPrice(),
                2,
                product.getImageUrl()
        );
        return order;
    }

    private User customer() {
        User user = new User("customer@example.com", "customer", "hash", UserRole.CUSTOMER);
        user.setId(1L);
        return user;
    }

    private Product product(int stockQuantity) {
        Category category = new Category("Footwear", "Shoes and boots", true);
        category.setId(2L);

        Product product = new Product(
                "Trail Shoe",
                "Stable running shoe",
                category,
                new BigDecimal("89.99"),
                stockQuantity,
                "https://example.com/trail-shoe.jpg",
                true
        );
        product.setId(7L);
        return product;
    }
}

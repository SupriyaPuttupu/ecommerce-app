package com.ecommerce.service;

import com.ecommerce.dto.payment.MockPaymentRequest;
import com.ecommerce.dto.payment.PaymentResponse;
import com.ecommerce.entity.Order;
import com.ecommerce.entity.PaymentStatus;
import com.ecommerce.entity.PaymentTransaction;
import com.ecommerce.entity.Product;
import com.ecommerce.exception.ApiException;
import com.ecommerce.repository.OrderRepository;
import com.ecommerce.repository.PaymentTransactionRepository;
import com.ecommerce.repository.ProductRepository;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PaymentService {

    private final OrderRepository orderRepository;
    private final PaymentTransactionRepository paymentTransactionRepository;
    private final ProductRepository productRepository;

    public PaymentService(
            OrderRepository orderRepository,
            PaymentTransactionRepository paymentTransactionRepository,
            ProductRepository productRepository
    ) {
        this.orderRepository = orderRepository;
        this.paymentTransactionRepository = paymentTransactionRepository;
        this.productRepository = productRepository;
    }

    @Transactional
    public PaymentResponse processMockPayment(Long customerId, MockPaymentRequest request) {
        Order order = orderRepository.findByIdAndCustomerId(request.orderId(), customerId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "ORDER_NOT_FOUND", "Order not found"));

        if (order.isPaid()) {
            throw new ApiException(HttpStatus.CONFLICT, "ORDER_ALREADY_PAID", "Order is already paid");
        }

        if (Boolean.TRUE.equals(request.successful())) {
            return processSuccessfulPayment(order);
        }

        return processFailedPayment(order, request.failureReason());
    }

    private PaymentResponse processSuccessfulPayment(Order order) {
        Map<Long, Product> productsById = new LinkedHashMap<>();
        Map<Long, Integer> quantitiesByProductId = new LinkedHashMap<>();

        order.getItems().forEach(item -> {
            productsById.computeIfAbsent(item.getProductId(), this::findProduct);
            quantitiesByProductId.merge(item.getProductId(), item.getQuantity(), Integer::sum);
        });

        quantitiesByProductId.forEach((productId, quantity) -> validateStock(productsById.get(productId), quantity));
        quantitiesByProductId.forEach((productId, quantity) -> reduceStock(productsById.get(productId), quantity));
        order.markPaid();

        PaymentTransaction transaction = paymentTransactionRepository.save(new PaymentTransaction(
                order,
                generateTransactionId(),
                PaymentStatus.PAID,
                order.getTotalAmount(),
                null
        ));

        return toResponse(transaction, order);
    }

    private PaymentResponse processFailedPayment(Order order, String failureReason) {
        String normalizedFailureReason = hasText(failureReason) ? failureReason.trim() : "Mock payment failed";
        order.markPaymentFailed();

        PaymentTransaction transaction = paymentTransactionRepository.save(new PaymentTransaction(
                order,
                generateTransactionId(),
                PaymentStatus.FAILED,
                order.getTotalAmount(),
                normalizedFailureReason
        ));

        return toResponse(transaction, order);
    }

    private void validateStock(Product product, int quantity) {
        if (quantity > product.getStockQuantity()) {
            throw new ApiException(HttpStatus.CONFLICT, "INSUFFICIENT_STOCK", "Requested quantity exceeds available stock");
        }
    }

    private void reduceStock(Product product, int quantity) {
        product.setStockQuantity(product.getStockQuantity() - quantity);
    }

    private Product findProduct(Long productId) {
        return productRepository.findById(productId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "PRODUCT_NOT_FOUND", "Product not found"));
    }

    private PaymentResponse toResponse(PaymentTransaction transaction, Order order) {
        return new PaymentResponse(
                transaction.getId(),
                order.getId(),
                transaction.getTransactionId(),
                transaction.getStatus(),
                order.getStatus(),
                transaction.getAmount(),
                transaction.getFailureReason(),
                transaction.getCreatedAt()
        );
    }

    private String generateTransactionId() {
        return "MOCK-" + UUID.randomUUID();
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }
}

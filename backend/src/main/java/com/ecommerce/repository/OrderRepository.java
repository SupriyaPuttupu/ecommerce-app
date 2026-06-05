package com.ecommerce.repository;

import com.ecommerce.entity.Order;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<Order, Long> {

    Optional<Order> findByIdAndCustomerId(Long id, Long customerId);

    List<Order> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
}

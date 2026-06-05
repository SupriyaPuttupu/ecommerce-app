package com.ecommerce.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.ecommerce.dto.cart.AddCartItemRequest;
import com.ecommerce.dto.cart.CartResponse;
import com.ecommerce.dto.cart.UpdateCartItemRequest;
import com.ecommerce.entity.Cart;
import com.ecommerce.entity.CartItem;
import com.ecommerce.entity.Category;
import com.ecommerce.entity.Product;
import com.ecommerce.entity.User;
import com.ecommerce.entity.UserRole;
import com.ecommerce.exception.ApiException;
import com.ecommerce.repository.CartItemRepository;
import com.ecommerce.repository.CartRepository;
import com.ecommerce.repository.ProductRepository;
import com.ecommerce.repository.UserRepository;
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
class CartServiceTest {

    @Mock
    private CartRepository cartRepository;

    @Mock
    private CartItemRepository cartItemRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private UserRepository userRepository;

    private CartService cartService;

    @BeforeEach
    void setUp() {
        cartService = new CartService(cartRepository, cartItemRepository, productRepository, userRepository);
    }

    @Test
    void getActiveCartCreatesOneWhenMissing() {
        when(cartRepository.findByCustomerIdAndActiveTrue(1L)).thenReturn(Optional.empty());
        when(userRepository.findById(1L)).thenReturn(Optional.of(customer()));
        when(cartRepository.save(any(Cart.class))).thenAnswer(invocation -> {
            Cart cart = invocation.getArgument(0);
            cart.setId(11L);
            return cart;
        });

        CartResponse response = cartService.getActiveCart(1L);

        ArgumentCaptor<Cart> cartCaptor = ArgumentCaptor.forClass(Cart.class);
        verify(cartRepository).save(cartCaptor.capture());
        assertThat(cartCaptor.getValue().getCustomer().getId()).isEqualTo(1L);
        assertThat(cartCaptor.getValue().isActive()).isTrue();
        assertThat(response.id()).isEqualTo(11L);
        assertThat(response.items()).isEmpty();
    }

    @Test
    void addItemValidatesActiveProductAndCombinesQuantity() {
        Cart cart = cart();
        Product product = product(true, 5);
        cart.addItem(new CartItem(cart, product, 2));

        when(cartRepository.findByCustomerIdAndActiveTrue(1L)).thenReturn(Optional.of(cart));
        when(productRepository.findById(7L)).thenReturn(Optional.of(product));

        CartResponse response = cartService.addItem(1L, new AddCartItemRequest(7L, 2));

        assertThat(cart.getItems()).hasSize(1);
        assertThat(cart.getItems().get(0).getQuantity()).isEqualTo(4);
        assertThat(response.totalAmount()).isEqualByComparingTo("359.96");
    }

    @Test
    void addItemRejectsInactiveProduct() {
        when(cartRepository.findByCustomerIdAndActiveTrue(1L)).thenReturn(Optional.of(cart()));
        when(productRepository.findById(7L)).thenReturn(Optional.of(product(false, 5)));

        assertThatThrownBy(() -> cartService.addItem(1L, new AddCartItemRequest(7L, 1)))
                .isInstanceOf(ApiException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    void addItemRejectsQuantityAboveStock() {
        when(cartRepository.findByCustomerIdAndActiveTrue(1L)).thenReturn(Optional.of(cart()));
        when(productRepository.findById(7L)).thenReturn(Optional.of(product(true, 2)));

        assertThatThrownBy(() -> cartService.addItem(1L, new AddCartItemRequest(7L, 3)))
                .isInstanceOf(ApiException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.CONFLICT);
    }

    @Test
    void updateItemValidatesOwnershipAndStock() {
        Cart cart = cart();
        Product product = product(true, 5);
        CartItem item = new CartItem(cart, product, 2);
        item.setId(21L);
        cart.addItem(item);

        when(cartRepository.findByCustomerIdAndActiveTrue(1L)).thenReturn(Optional.of(cart));
        when(cartItemRepository.findByIdAndCartId(21L, 11L)).thenReturn(Optional.of(item));

        CartResponse response = cartService.updateItem(1L, 21L, new UpdateCartItemRequest(4));

        assertThat(item.getQuantity()).isEqualTo(4);
        assertThat(response.totalAmount()).isEqualByComparingTo("359.96");
    }

    @Test
    void removeItemDeletesFromActiveCart() {
        Cart cart = cart();
        Product product = product(true, 5);
        CartItem item = new CartItem(cart, product, 2);
        item.setId(21L);
        cart.addItem(item);

        when(cartRepository.findByCustomerIdAndActiveTrue(1L)).thenReturn(Optional.of(cart));
        when(cartItemRepository.findByIdAndCartId(21L, 11L)).thenReturn(Optional.of(item));

        CartResponse response = cartService.removeItem(1L, 21L);

        verify(cartItemRepository).delete(item);
        assertThat(cart.getItems()).isEmpty();
        assertThat(response.totalAmount()).isEqualByComparingTo("0");
    }

    private Cart cart() {
        Cart cart = new Cart(customer());
        cart.setId(11L);
        return cart;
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

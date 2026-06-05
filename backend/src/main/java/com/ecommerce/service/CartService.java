package com.ecommerce.service;

import com.ecommerce.dto.cart.AddCartItemRequest;
import com.ecommerce.dto.cart.CartItemResponse;
import com.ecommerce.dto.cart.CartResponse;
import com.ecommerce.dto.cart.UpdateCartItemRequest;
import com.ecommerce.entity.Cart;
import com.ecommerce.entity.CartItem;
import com.ecommerce.entity.Product;
import com.ecommerce.entity.User;
import com.ecommerce.entity.UserRole;
import com.ecommerce.exception.ApiException;
import com.ecommerce.repository.CartItemRepository;
import com.ecommerce.repository.CartRepository;
import com.ecommerce.repository.ProductRepository;
import com.ecommerce.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public CartService(
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            ProductRepository productRepository,
            UserRepository userRepository
    ) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public CartResponse getActiveCart(Long customerId) {
        return toResponse(getOrCreateActiveCart(customerId));
    }

    @Transactional
    public CartResponse addItem(Long customerId, AddCartItemRequest request) {
        Cart cart = getOrCreateActiveCart(customerId);
        Product product = findPurchasableProduct(request.productId());
        int requestedQuantity = request.quantity();

        CartItem item = cart.findItemByProductId(product.getId())
                .orElseGet(() -> {
                    CartItem newItem = new CartItem(cart, product, 0);
                    cart.addItem(newItem);
                    return newItem;
                });

        int newQuantity = item.getQuantity() + requestedQuantity;
        validateStock(product, newQuantity);
        item.setQuantity(newQuantity);

        return toResponse(cart);
    }

    @Transactional
    public CartResponse updateItem(Long customerId, Long itemId, UpdateCartItemRequest request) {
        Cart cart = getOrCreateActiveCart(customerId);
        CartItem item = findCartItem(cart, itemId);

        validatePurchasable(item.getProduct());
        validateStock(item.getProduct(), request.quantity());
        item.setQuantity(request.quantity());

        return toResponse(cart);
    }

    @Transactional
    public CartResponse removeItem(Long customerId, Long itemId) {
        Cart cart = getOrCreateActiveCart(customerId);
        CartItem item = findCartItem(cart, itemId);

        cart.removeItem(item);
        cartItemRepository.delete(item);

        return toResponse(cart);
    }

    private Cart getOrCreateActiveCart(Long customerId) {
        return cartRepository.findByCustomerIdAndActiveTrue(customerId)
                .orElseGet(() -> cartRepository.save(new Cart(findActiveCustomer(customerId))));
    }

    private User findActiveCustomer(Long customerId) {
        return userRepository.findById(customerId)
                .filter(User::isActive)
                .filter(user -> user.getRole() == UserRole.CUSTOMER)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "CUSTOMER_NOT_FOUND", "Customer not found"));
    }

    private Product findPurchasableProduct(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "PRODUCT_NOT_FOUND", "Product not found"));

        validatePurchasable(product);
        return product;
    }

    private CartItem findCartItem(Cart cart, Long itemId) {
        return cartItemRepository.findByIdAndCartId(itemId, cart.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "CART_ITEM_NOT_FOUND", "Cart item not found"));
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

    private CartResponse toResponse(Cart cart) {
        return new CartResponse(
                cart.getId(),
                cart.getCustomer().getId(),
                cart.getItems().stream()
                        .map(this::toItemResponse)
                        .toList(),
                cart.totalAmount()
        );
    }

    private CartItemResponse toItemResponse(CartItem item) {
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
}

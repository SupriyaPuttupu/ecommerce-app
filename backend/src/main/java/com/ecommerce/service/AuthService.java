package com.ecommerce.service;

import com.ecommerce.dto.auth.AuthResponse;
import com.ecommerce.dto.auth.AuthUserResponse;
import com.ecommerce.dto.auth.LoginRequest;
import com.ecommerce.dto.auth.RegisterRequest;
import com.ecommerce.entity.User;
import com.ecommerce.entity.UserRole;
import com.ecommerce.exception.ApiException;
import com.ecommerce.repository.UserRepository;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = normalizeEmail(request.email());
        String username = normalizeUsername(request.username());

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "USER_ALREADY_EXISTS", "Email is already registered");
        }

        if (username != null && userRepository.existsByUsernameIgnoreCase(username)) {
            throw new ApiException(HttpStatus.CONFLICT, "USER_ALREADY_EXISTS", "Username is already registered");
        }

        User user = new User(
                email,
                username,
                passwordEncoder.encode(request.password()),
                UserRole.CUSTOMER
        );

        return toAuthResponse(userRepository.save(user));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        User user = findByIdentifier(request.identifier())
                .filter(User::isActive)
                .orElseThrow(() -> invalidCredentials());

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw invalidCredentials();
        }

        return toAuthResponse(user);
    }

    private Optional<User> findByIdentifier(String identifier) {
        String normalized = normalizeEmail(identifier);

        Optional<User> byEmail = userRepository.findByEmailIgnoreCase(normalized);
        if (byEmail.isPresent()) {
            return byEmail;
        }

        return userRepository.findByUsernameIgnoreCase(normalizeUsername(identifier));
    }

    private AuthResponse toAuthResponse(User user) {
        return new AuthResponse(
                "Bearer",
                jwtService.generateToken(user),
                jwtService.expiresInSeconds(),
                new AuthUserResponse(
                        user.getId(),
                        user.getEmail(),
                        user.getUsername(),
                        user.getRole()
                )
        );
    }

    private ApiException invalidCredentials() {
        return new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Invalid credentials");
    }

    private String normalizeEmail(String value) {
        return value == null ? null : value.trim().toLowerCase();
    }

    private String normalizeUsername(String value) {
        return StringUtils.hasText(value) ? value.trim().toLowerCase() : null;
    }
}

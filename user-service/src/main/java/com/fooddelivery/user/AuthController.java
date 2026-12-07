package com.fooddelivery.user;

import java.nio.charset.StandardCharsets;
import java.util.Date;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final long TOKEN_VALIDITY_MILLIS = 24 * 60 * 60 * 1000L;

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private final byte[] signingKey;

    public AuthController(
            UserRepository userRepository,
            @Value("${JWT_SECRET:change-this-development-secret-key-32chars}") String secret
    ) {
        this.userRepository = userRepository;
        this.signingKey = secret.getBytes(StandardCharsets.UTF_8);
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Token register(@Valid @RequestBody Request request) {
        if (userRepository.findByEmailIgnoreCase(request.email()).isPresent()) {
            throw new IllegalArgumentException("Email already registered");
        }

        User.Role role = request.role() == null
                ? User.Role.CLIENT
                : request.role();
        User user = new User(
                request.email(),
                passwordEncoder.encode(request.password()),
                role
        );

        return createToken(userRepository.save(user));
    }

    @PostMapping("/login")
    public Token login(@Valid @RequestBody Request request) {
        User user = userRepository.findByEmailIgnoreCase(request.email())
                .orElseThrow(() -> new IllegalArgumentException("Invalid credentials"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid credentials");
        }

        return createToken(user);
    }

    private Token createToken(User user) {
        Date now = new Date();
        Date expiration = new Date(now.getTime() + TOKEN_VALIDITY_MILLIS);

        String token = Jwts.builder()
                .subject(user.getId())
                .claim("role", user.getRole().name())
                .claim("email", user.getEmail())
                .issuedAt(now)
                .expiration(expiration)
                .signWith(Keys.hmacShaKeyFor(signingKey))
                .compact();

        return new Token(token, user.getId(), user.getRole());
    }

    public record Request(
            @Email @NotBlank String email,
            @Size(min = 8) String password,
            User.Role role
    ) {
    }

    public record Token(String token, String userId, User.Role role) {
    }
}

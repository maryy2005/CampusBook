package com.campusbook.user.security;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;

/**
 * app.jwt.* in application.yml. The secret is shared by ALL services (env var JWT_SECRET),
 * so each one can verify tokens locally without calling the User Service.
 */
@ConfigurationProperties(prefix = "app.jwt")
public record JwtProperties(String secret, String issuer, Duration expiration) {

    public JwtProperties {
        if (secret == null || secret.getBytes(java.nio.charset.StandardCharsets.UTF_8).length < 32) {
            throw new IllegalStateException("JWT_SECRET must be set (at least 32 characters). See .env.example.");
        }
        if (issuer == null || issuer.isBlank()) {
            issuer = "campusbook-user-service";
        }
        if (expiration == null) {
            expiration = Duration.ofHours(1);
        }
    }
}

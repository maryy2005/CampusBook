package com.campusbook.user.user.dto;

import com.campusbook.user.user.Role;
import com.campusbook.user.user.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

/**
 * Request/response bodies, matching what the CampusBook frontend sends and reads
 * (frontend/src/pages/Login/AuthForm.jsx, components/layout/UserMenu.jsx).
 */
public final class UserDtos {

    private UserDtos() {
    }

    /** {"firstName","lastName","email","password","role":"Étudiant"|"Professeur"} */
    public record RegisterRequest(
            @NotBlank(message = "Indiquez votre prénom.") @Size(max = 60) String firstName,
            @NotBlank(message = "Indiquez votre nom.") @Size(max = 60) String lastName,
            @NotBlank(message = "Indiquez votre email universitaire.") @Email(message = "Email invalide.") @Size(max = 254) String email,
            // BCrypt only uses the first 72 bytes of a password.
            @NotBlank(message = "Indiquez votre mot de passe.") @Size(min = 8, max = 72, message = "8 caractères minimum.") String password,
            @NotNull(message = "Indiquez votre profil.") Role role) {
    }

    public record LoginRequest(
            @NotBlank(message = "Indiquez votre email universitaire.") @Email(message = "Email invalide.") String email,
            @NotBlank(message = "Indiquez votre mot de passe.") String password) {
    }

    /** What every endpoint returns for a user. Never contains the password hash. */
    public record UserResponse(UUID id, String firstName, String lastName, String email, Role role, Instant createdAt) {

        public static UserResponse from(User user) {
            return new UserResponse(user.getId(), user.getFirstName(), user.getLastName(), user.getEmail(),
                    user.getRole(), user.getCreatedAt());
        }
    }

    public record ChangeRoleRequest(@NotNull Role role) {
    }

    /** {"token","tokenType","expiresIn","user"}: the frontend stores this object as its session. */
    public record LoginResponse(String token, String tokenType, long expiresIn, UserResponse user) {
    }
}

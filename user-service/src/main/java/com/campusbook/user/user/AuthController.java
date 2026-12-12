package com.campusbook.user.user;

import com.campusbook.user.user.dto.UserDtos.LoginRequest;
import com.campusbook.user.user.dto.UserDtos.LoginResponse;
import com.campusbook.user.user.dto.UserDtos.RegisterRequest;
import com.campusbook.user.user.dto.UserDtos.UserResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    /** 201 + Location: /api/users/{id}. Errors: 400 VALIDATION_FAILED / ROLE_NOT_ALLOWED, 409 EMAIL_ALREADY_USED. */
    @PostMapping("/register")
    public ResponseEntity<UserResponse> register(@Valid @RequestBody RegisterRequest request) {
        UserResponse created = userService.register(request);
        return ResponseEntity.created(URI.create("/api/users/" + created.id())).body(created);
    }

    /** 200 {token, tokenType, expiresIn, user}. Errors: 400 VALIDATION_FAILED, 401 INVALID_CREDENTIALS. */
    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return userService.login(request);
    }
}

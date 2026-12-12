package com.campusbook.user.user;

import com.campusbook.user.error.ApiException;
import com.campusbook.user.security.JwtService;
import com.campusbook.user.user.dto.UserDtos.LoginRequest;
import com.campusbook.user.user.dto.UserDtos.LoginResponse;
import com.campusbook.user.user.dto.UserDtos.RegisterRequest;
import com.campusbook.user.user.dto.UserDtos.UserResponse;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class UserService {

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UserService(UserRepository users, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public UserResponse register(RegisterRequest request) {
        if (request.role() == Role.ADMIN) {
            throw ApiException.roleNotAllowed();
        }
        String email = normalizeEmail(request.email());
        if (users.existsByEmail(email)) {
            throw ApiException.emailAlreadyUsed(email);
        }
        User user = new User(request.firstName().trim(), request.lastName().trim(), email,
                passwordEncoder.encode(request.password()), request.role());
        // saveAndFlush so a concurrent duplicate hits the unique index here and becomes a 409, not a 500.
        return UserResponse.from(users.saveAndFlush(user));
    }

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        User user = users.findByEmail(normalizeEmail(request.email()))
                .filter(u -> passwordEncoder.matches(request.password(), u.getPasswordHash()))
                // Same error whether the email or the password is wrong: don't reveal which accounts exist.
                .orElseThrow(ApiException::invalidCredentials);
        return new LoginResponse(jwtService.issueToken(user), "Bearer", jwtService.expiresInSeconds(), UserResponse.from(user));
    }

    @Transactional(readOnly = true)
    public UserResponse getById(UUID id) {
        return users.findById(id).map(UserResponse::from).orElseThrow(() -> ApiException.userNotFound(id));
    }

    @Transactional(readOnly = true)
    public List<UserResponse> listAll() {
        return users.findAll().stream().map(UserResponse::from).toList();
    }

    /** ADMIN only. An admin can't change their own role (so the last admin can't lock everyone out). */
    @Transactional
    public UserResponse changeRole(UUID id, Role role, UUID actingAdminId) {
        if (id.equals(actingAdminId)) {
            throw ApiException.cannotModifySelf();
        }
        User user = users.findById(id).orElseThrow(() -> ApiException.userNotFound(id));
        user.changeRole(role);
        return UserResponse.from(user);
    }

    /** ADMIN only. An admin can't delete their own account. */
    @Transactional
    public void delete(UUID id, UUID actingAdminId) {
        if (id.equals(actingAdminId)) {
            throw ApiException.cannotModifySelf();
        }
        if (!users.existsById(id)) {
            throw ApiException.userNotFound(id);
        }
        users.deleteById(id);
    }

    @Transactional
    public void createAdminIfMissing(String firstName, String lastName, String email, String rawPassword) {
        String normalized = normalizeEmail(email);
        if (!users.existsByEmail(normalized)) {
            users.save(new User(firstName, lastName, normalized, passwordEncoder.encode(rawPassword), Role.ADMIN));
        }
    }

    static String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}

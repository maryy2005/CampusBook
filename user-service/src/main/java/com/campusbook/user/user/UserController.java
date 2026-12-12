package com.campusbook.user.user;

import com.campusbook.user.user.dto.UserDtos.ChangeRoleRequest;
import com.campusbook.user.user.dto.UserDtos.UserResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    /** The logged-in user, read from the token's "sub" claim. */
    @GetMapping("/me")
    public UserResponse me(@AuthenticationPrincipal Jwt jwt) {
        return userService.getById(UUID.fromString(jwt.getSubject()));
    }

    /** Used by other services (e.g. Notification needs the email). 404 USER_NOT_FOUND. */
    @GetMapping("/{id}")
    public UserResponse byId(@PathVariable UUID id) {
        return userService.getById(id);
    }

    /** ADMIN only (enforced in SecurityConfig). */
    @GetMapping
    public List<UserResponse> all() {
        return userService.listAll();
    }

    /** ADMIN only. Body: {"role":"PROFESSOR"}. 400 CANNOT_MODIFY_SELF, 404 USER_NOT_FOUND. */
    @PatchMapping("/{id}/role")
    public UserResponse changeRole(@PathVariable UUID id,
                                   @Valid @RequestBody ChangeRoleRequest request,
                                   @AuthenticationPrincipal Jwt jwt) {
        return userService.changeRole(id, request.role(), UUID.fromString(jwt.getSubject()));
    }

    /** ADMIN only. 204 No Content. 400 CANNOT_MODIFY_SELF, 404 USER_NOT_FOUND. */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id, @AuthenticationPrincipal Jwt jwt) {
        userService.delete(id, UUID.fromString(jwt.getSubject()));
        return ResponseEntity.noContent().build();
    }
}

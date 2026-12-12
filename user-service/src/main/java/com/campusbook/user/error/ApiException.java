package com.campusbook.user.error;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.ErrorResponseException;

/**
 * Business error rendered as an RFC 9457 ProblemDetail, e.g.
 * {"status":409,"title":"Email already used","detail":"...","message":"...","code":"EMAIL_ALREADY_USED"}.
 * "message" is what the CampusBook frontend displays (same field as the Reservation Service's errors);
 * "code" is the stable value code can switch on.
 */
public class ApiException extends ErrorResponseException {

    private final String code;

    public ApiException(HttpStatus status, String code, String title, String message) {
        super(status, problem(status, code, title, message), null);
        this.code = code;
    }

    static ProblemDetail problem(HttpStatus status, String code, String title, String message) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, message);
        problem.setTitle(title);
        problem.setProperty("code", code);
        problem.setProperty("message", message);
        return problem;
    }

    public String getCode() {
        return code;
    }

    public static ApiException emailAlreadyUsed(String email) {
        return new ApiException(HttpStatus.CONFLICT, "EMAIL_ALREADY_USED", "Email already used",
                "Un compte existe déjà pour " + email + ".");
    }

    public static ApiException invalidCredentials() {
        return new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Invalid credentials",
                "Email ou mot de passe incorrect.");
    }

    public static ApiException userNotFound(Object id) {
        return new ApiException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User not found",
                "Utilisateur introuvable.");
    }

    public static ApiException cannotModifySelf() {
        return new ApiException(HttpStatus.BAD_REQUEST, "CANNOT_MODIFY_SELF", "Action not allowed on your own account",
                "Vous ne pouvez pas modifier ni supprimer votre propre compte.");
    }

    public static ApiException roleNotAllowed() {
        return new ApiException(HttpStatus.BAD_REQUEST, "ROLE_NOT_ALLOWED", "Role not allowed",
                "Seuls les profils Étudiant et Professeur peuvent être choisis à l'inscription.");
    }
}

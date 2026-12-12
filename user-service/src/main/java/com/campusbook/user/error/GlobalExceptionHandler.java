package com.campusbook.user.error;

import org.springframework.beans.TypeMismatchException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Every error leaves this service as a ProblemDetail (application/problem+json)
 * with "message" (shown by the frontend) and "code".
 */
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex,
                                                                  HttpHeaders headers,
                                                                  HttpStatusCode status,
                                                                  WebRequest request) {
        Map<String, String> fieldErrors = new LinkedHashMap<>();
        for (FieldError fieldError : ex.getBindingResult().getFieldErrors()) {
            fieldErrors.putIfAbsent(fieldError.getField(), fieldError.getDefaultMessage());
        }
        ProblemDetail problem = ApiException.problem(HttpStatus.BAD_REQUEST, "VALIDATION_FAILED",
                "Validation failed", "Certains champs sont invalides.");
        // Same name as the Reservation Service's error body.
        problem.setProperty("fieldErrors", fieldErrors);
        return ResponseEntity.badRequest().body(problem);
    }

    @Override
    protected ResponseEntity<Object> handleHttpMessageNotReadable(HttpMessageNotReadableException ex,
                                                                  HttpHeaders headers,
                                                                  HttpStatusCode status,
                                                                  WebRequest request) {
        // Malformed JSON or an unknown role such as "role": "Directeur".
        return ResponseEntity.badRequest().body(ApiException.problem(HttpStatus.BAD_REQUEST, "MALFORMED_REQUEST",
                "Malformed request", "Requête invalide : vérifiez les champs envoyés."));
    }

    @Override
    protected ResponseEntity<Object> handleTypeMismatch(TypeMismatchException ex,
                                                        HttpHeaders headers,
                                                        HttpStatusCode status,
                                                        WebRequest request) {
        // e.g. GET /api/users/not-a-uuid
        return ResponseEntity.badRequest().body(ApiException.problem(HttpStatus.BAD_REQUEST, "INVALID_PARAMETER",
                "Invalid parameter", "Le paramètre « " + ex.getPropertyName() + " » est invalide."));
    }

    /** Built-in Spring errors (404 route, 405 method...) also get a "message". */
    @Override
    protected ResponseEntity<Object> handleExceptionInternal(Exception ex, Object body, HttpHeaders headers,
                                                             HttpStatusCode statusCode, WebRequest request) {
        if (body instanceof ProblemDetail problem
                && (problem.getProperties() == null || !problem.getProperties().containsKey("message"))) {
            problem.setProperty("message", problem.getDetail() != null ? problem.getDetail() : "La requête a échoué.");
        }
        return super.handleExceptionInternal(ex, body, headers, statusCode, request);
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ProblemDetail handleDataIntegrity(DataIntegrityViolationException ex) {
        // Two concurrent registrations with the same email: the unique index wins the race.
        return ApiException.problem(HttpStatus.CONFLICT, "EMAIL_ALREADY_USED", "Email already used",
                "Un compte existe déjà pour cet email.");
    }
}

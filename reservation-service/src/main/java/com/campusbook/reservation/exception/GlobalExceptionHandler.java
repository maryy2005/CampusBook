package com.campusbook.reservation.exception;

import com.campusbook.reservation.auth.AuthServiceUnavailableException;
import com.campusbook.reservation.auth.UnauthenticatedException;
import com.campusbook.reservation.dto.ErrorResponse;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.ServletWebRequest;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/** Gives every error the same JSON body. The parent class covers Spring MVC's own errors. */
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

	private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

	@ExceptionHandler(UnauthenticatedException.class)
	public ResponseEntity<Object> unauthenticated(UnauthenticatedException ex, WebRequest request) {
		HttpHeaders headers = new HttpHeaders();
		headers.set(HttpHeaders.WWW_AUTHENTICATE, "Bearer");
		return build(HttpStatus.UNAUTHORIZED, ex.getMessage(), headers, request, Map.of());
	}

	@ExceptionHandler(ForbiddenOperationException.class)
	public ResponseEntity<Object> forbidden(ForbiddenOperationException ex, WebRequest request) {
		return build(HttpStatus.FORBIDDEN, ex.getMessage(), new HttpHeaders(), request, Map.of());
	}

	@ExceptionHandler(ReservationNotFoundException.class)
	public ResponseEntity<Object> notFound(ReservationNotFoundException ex, WebRequest request) {
		return build(HttpStatus.NOT_FOUND, ex.getMessage(), new HttpHeaders(), request, Map.of());
	}

	@ExceptionHandler(ReservationConflictException.class)
	public ResponseEntity<Object> conflict(ReservationConflictException ex, WebRequest request) {
		return build(HttpStatus.CONFLICT, ex.getMessage(), new HttpHeaders(), request, Map.of());
	}

	@ExceptionHandler(AuthServiceUnavailableException.class)
	public ResponseEntity<Object> authUnavailable(AuthServiceUnavailableException ex, WebRequest request) {
		log.warn("Cannot verify the user: {}", ex.getMessage(), ex);
		return build(HttpStatus.SERVICE_UNAVAILABLE, ex.getMessage(), new HttpHeaders(), request, Map.of());
	}

	@ExceptionHandler(Exception.class)
	public ResponseEntity<Object> unexpected(Exception ex, WebRequest request) {
		log.error("Unexpected error", ex);
		return build(HttpStatus.INTERNAL_SERVER_ERROR, "Erreur interne du service Réservations.",
				new HttpHeaders(), request, Map.of());
	}

	@Override
	protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex,
			HttpHeaders headers, HttpStatusCode status, WebRequest request) {
		Map<String, String> fieldErrors = new LinkedHashMap<>();
		ex.getBindingResult().getFieldErrors()
				.forEach(error -> fieldErrors.putIfAbsent(error.getField(), error.getDefaultMessage()));
		String message = fieldErrors.values().stream().findFirst().orElse("Requête invalide.");
		return build(status, message, headers, request, fieldErrors);
	}

	@Override
	protected ResponseEntity<Object> handleExceptionInternal(Exception ex, Object body, HttpHeaders headers,
			HttpStatusCode status, WebRequest request) {
		String message = status.is5xxServerError() ? "Erreur interne du service Réservations." : "Requête invalide.";
		if (status.is5xxServerError()) {
			log.error("Request failed", ex);
		}
		return build(status, message, headers, request, Map.of());
	}

	private ResponseEntity<Object> build(HttpStatusCode status, String message, HttpHeaders headers,
			WebRequest request, Map<String, String> fieldErrors) {
		HttpStatus known = HttpStatus.resolve(status.value());
		String path = request instanceof ServletWebRequest servlet ? servlet.getRequest().getRequestURI() : "";
		ErrorResponse body = new ErrorResponse(Instant.now(), status.value(),
				known != null ? known.getReasonPhrase() : "Error", message, path, fieldErrors);
		return new ResponseEntity<>(body, headers, status);
	}
}

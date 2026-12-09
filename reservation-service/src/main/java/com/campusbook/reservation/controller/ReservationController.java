package com.campusbook.reservation.controller;

import com.campusbook.reservation.auth.CurrentUser;
import com.campusbook.reservation.dto.CreateReservationRequest;
import com.campusbook.reservation.dto.ReservationResponse;
import com.campusbook.reservation.service.ReservationService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

	private final ReservationService service;

	public ReservationController(ReservationService service) {
		this.service = service;
	}

	// @CurrentUser comes first so that authentication is checked before the body.

	@GetMapping("/me")
	public List<ReservationResponse> mine(@CurrentUser String email) {
		return service.findMine(email);
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public ReservationResponse create(@CurrentUser String email, @Valid @RequestBody CreateReservationRequest request) {
		return service.create(request, email);
	}

	@PatchMapping("/{id}/cancel")
	public ReservationResponse cancel(@CurrentUser String email, @PathVariable("id") UUID id) {
		return service.cancel(id, email);
	}
}

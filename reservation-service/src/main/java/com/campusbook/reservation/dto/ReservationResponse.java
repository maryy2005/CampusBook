package com.campusbook.reservation.dto;

import com.campusbook.reservation.entity.Reservation;
import com.campusbook.reservation.entity.ReservationStatus;
import java.time.LocalDate;
import java.util.UUID;

/** Exactly the shape the React frontend reads. The owner's email is not exposed. */
public record ReservationResponse(
		UUID id,
		String resourceId,
		String resourceName,
		String location,
		LocalDate date,
		int start,
		int end,
		int quantity,
		ReservationStatus status) {

	public static ReservationResponse from(Reservation r) {
		return new ReservationResponse(r.getId(), r.getResourceId(), r.getResourceName(), r.getLocation(),
				r.getDate(), r.getStart(), r.getEnd(), r.getQuantity(), r.getStatus());
	}
}

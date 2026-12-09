package com.campusbook.reservation.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

/** Body of POST /api/reservations. The owner is never read from the body. */
public record CreateReservationRequest(
		@NotBlank(message = "La ressource est obligatoire.") @Size(max = 100, message = "100 caractères maximum.")
		String resourceId,

		@NotBlank(message = "Le nom de la ressource est obligatoire.") @Size(max = 200, message = "200 caractères maximum.")
		String resourceName,

		@NotBlank(message = "Le lieu est obligatoire.") @Size(max = 200, message = "200 caractères maximum.")
		String location,

		@NotNull(message = "La date est obligatoire.")
		LocalDate date,

		@NotNull(message = "L'heure de début est obligatoire.")
		@Min(value = 0, message = "L'heure de début doit être positive ou nulle.")
		Integer start,

		@NotNull(message = "L'heure de fin est obligatoire.")
		@Max(value = 1440, message = "L'heure de fin ne peut pas dépasser 1440.")
		Integer end) {

	@AssertTrue(message = "L'heure de début doit précéder l'heure de fin.")
	public boolean isTimeRangeValid() {
		return start == null || end == null || start < end;
	}
}

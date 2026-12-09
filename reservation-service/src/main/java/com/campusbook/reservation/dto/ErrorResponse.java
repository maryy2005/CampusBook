package com.campusbook.reservation.dto;

import java.time.Instant;
import java.util.Map;

/** Error body. The frontend displays "message". */
public record ErrorResponse(
		Instant timestamp,
		int status,
		String error,
		String message,
		String path,
		Map<String, String> fieldErrors) {
}

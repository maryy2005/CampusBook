package com.campusbook.reservation.auth;

final class BearerToken {

	private BearerToken() {
	}

	static String from(String authorizationHeader) {
		if (authorizationHeader != null && authorizationHeader.regionMatches(true, 0, "Bearer ", 0, 7)) {
			String token = authorizationHeader.substring(7).trim();
			if (!token.isEmpty()) {
				return token;
			}
		}
		throw new UnauthenticatedException("Authentification requise.");
	}
}

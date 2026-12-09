package com.campusbook.reservation.auth;

/**
 * The only place that knows how a user is identified. To change the protocol
 * (for example local JWT verification), write another implementation.
 */
public interface CurrentUserProvider {

	/**
	 * @param authorizationHeader value of the Authorization header, possibly null
	 * @return the user's email in lower case
	 * @throws UnauthenticatedException if the caller cannot be identified
	 * @throws AuthServiceUnavailableException if identity cannot be checked right now
	 */
	String resolveEmail(String authorizationHeader);
}

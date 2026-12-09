package com.campusbook.reservation.auth;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpHeaders;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/**
 * Default (production) mode. Forwards the caller's token to User Service,
 * GET {user-service}/users/me, and reads "email" from the answer.
 * The token is treated as opaque, so User Service is free to choose its format.
 */
@Component
@ConditionalOnProperty(name = "app.auth.mode", havingValue = "user-service", matchIfMissing = true)
public class UserServiceCurrentUserProvider implements CurrentUserProvider {

	record UserProfile(String email) {
	}

	private final RestClient restClient;

	public UserServiceCurrentUserProvider(@Value("${app.auth.user-service-url}") String userServiceUrl) {
		HttpClient httpClient = HttpClient.newBuilder()
				.version(HttpClient.Version.HTTP_1_1)
				.connectTimeout(Duration.ofSeconds(3))
				.build();
		JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(httpClient);
		requestFactory.setReadTimeout(Duration.ofSeconds(3));
		this.restClient = RestClient.builder().baseUrl(userServiceUrl).requestFactory(requestFactory).build();
	}

	@Override
	public String resolveEmail(String authorizationHeader) {
		String token = BearerToken.from(authorizationHeader);
		UserProfile profile;
		try {
			profile = restClient.get()
					.uri("/users/me")
					.header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
					.retrieve()
					.body(UserProfile.class);
		}
		catch (HttpClientErrorException.Unauthorized | HttpClientErrorException.Forbidden ex) {
			throw new UnauthenticatedException("Session invalide ou expirée.");
		}
		catch (RestClientException ex) {
			throw new AuthServiceUnavailableException("Le service Utilisateurs est indisponible.", ex);
		}
		if (profile == null || profile.email() == null || profile.email().isBlank()) {
			throw new AuthServiceUnavailableException("Réponse invalide du service Utilisateurs.", null);
		}
		return profile.email().trim().toLowerCase(Locale.ROOT);
	}
}

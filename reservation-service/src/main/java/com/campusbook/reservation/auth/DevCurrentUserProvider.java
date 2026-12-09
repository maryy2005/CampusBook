package com.campusbook.reservation.auth;

import java.util.Arrays;
import java.util.Locale;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

/**
 * TEMPORARY, LOCAL DEVELOPMENT ONLY. NOT AUTHENTICATION: anyone can claim any identity
 * by sending "Authorization: Bearer dev:someone@example.com".
 * Active only with app.auth.mode=dev (set by the "dev" profile).
 */
@Component
@ConditionalOnProperty(name = "app.auth.mode", havingValue = "dev")
public class DevCurrentUserProvider implements CurrentUserProvider {

	private static final Pattern DEV_TOKEN = Pattern.compile("dev:([^\\s@]+@[^\\s@]+)");

	public DevCurrentUserProvider(Environment environment) {
		if (Arrays.asList(environment.getActiveProfiles()).contains("prod")) {
			throw new IllegalStateException("app.auth.mode=dev is forbidden with the prod profile.");
		}
		Logger log = LoggerFactory.getLogger(DevCurrentUserProvider.class);
		log.warn("DEVELOPMENT AUTHENTICATION IS ON: identities are not verified. Never deploy like this.");
	}

	@Override
	public String resolveEmail(String authorizationHeader) {
		var matcher = DEV_TOKEN.matcher(BearerToken.from(authorizationHeader));
		if (!matcher.matches()) {
			throw new UnauthenticatedException("Jeton de développement invalide (attendu : dev:email).");
		}
		return matcher.group(1).toLowerCase(Locale.ROOT);
	}
}

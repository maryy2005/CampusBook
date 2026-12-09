package com.campusbook.reservation.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/** Runs the real provider against a tiny stand-in for User Service. */
class UserServiceCurrentUserProviderTest {

	private HttpServer server;
	private UserServiceCurrentUserProvider provider;

	@BeforeEach
	void start() throws IOException {
		server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
		server.createContext("/api/users/me", exchange -> {
			boolean ok = "Bearer good".equals(exchange.getRequestHeaders().getFirst("Authorization"));
			byte[] body = (ok ? "{\"firstName\":\"A\",\"email\":\"Amine.K@edu.uiz.ac.ma\"}" : "{}")
					.getBytes(StandardCharsets.UTF_8);
			exchange.getResponseHeaders().set("Content-Type", "application/json");
			exchange.sendResponseHeaders(ok ? 200 : 401, body.length);
			exchange.getResponseBody().write(body);
			exchange.close();
		});
		server.start();
		provider = new UserServiceCurrentUserProvider("http://127.0.0.1:" + server.getAddress().getPort() + "/api");
	}

	@AfterEach
	void stop() {
		server.stop(0);
	}

	@Test
	void readsTheEmailFromUserService() {
		assertThat(provider.resolveEmail("Bearer good")).isEqualTo("amine.k@edu.uiz.ac.ma");
	}

	@Test
	void rejectsMissingOrRefusedTokens() {
		assertThatThrownBy(() -> provider.resolveEmail(null)).isInstanceOf(UnauthenticatedException.class);
		assertThatThrownBy(() -> provider.resolveEmail("Bearer bad")).isInstanceOf(UnauthenticatedException.class);
		assertThatThrownBy(() -> provider.resolveEmail("Bearer dev:a@b.c")).isInstanceOf(UnauthenticatedException.class);
	}

	@Test
	void reportsAnUnreachableUserService() {
		server.stop(0);
		assertThatThrownBy(() -> provider.resolveEmail("Bearer good"))
				.isInstanceOf(AuthServiceUnavailableException.class);
	}
}

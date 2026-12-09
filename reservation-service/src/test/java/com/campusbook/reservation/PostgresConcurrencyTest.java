package com.campusbook.reservation;

import static org.assertj.core.api.Assertions.assertThat;

import com.campusbook.reservation.dto.CreateReservationRequest;
import com.campusbook.reservation.exception.ReservationConflictException;
import com.campusbook.reservation.repository.ReservationRepository;
import com.campusbook.reservation.service.ReservationService;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

/**
 * Optional: needs a real, disposable PostgreSQL database. Set TEST_DB_URL, TEST_DB_USERNAME and
 * TEST_DB_PASSWORD. The reservations table of that database is dropped and recreated.
 */
@SpringBootTest
@EnabledIfEnvironmentVariable(named = "TEST_DB_URL", matches = ".+")
class PostgresConcurrencyTest {

	@DynamicPropertySource
	static void database(DynamicPropertyRegistry registry) {
		registry.add("spring.datasource.url", () -> System.getenv("TEST_DB_URL"));
		registry.add("spring.datasource.username", () -> System.getenv("TEST_DB_USERNAME"));
		registry.add("spring.datasource.password", () -> System.getenv("TEST_DB_PASSWORD"));
		registry.add("spring.jpa.hibernate.ddl-auto", () -> "create-drop");
	}

	@Autowired
	private ReservationService service;

	@Autowired
	private ReservationRepository repository;

	@Test
	void onlyOneOfManySimultaneousRequestsWins() throws Exception {
		var request = new CreateReservationRequest("race", "Salle A", "Bloc A", LocalDate.of(2026, 12, 10), 600, 660);
		List<Callable<Boolean>> attempts = new ArrayList<>();
		for (int i = 0; i < 8; i++) {
			String email = "user" + i + "@edu.uiz.ac.ma";
			attempts.add(() -> {
				try {
					service.create(request, email);
					return true;
				}
				catch (ReservationConflictException ex) {
					return false;
				}
			});
		}

		try (var pool = Executors.newFixedThreadPool(8)) {
			int successes = 0;
			for (Future<Boolean> result : pool.invokeAll(attempts)) {
				successes += result.get() ? 1 : 0;
			}
			assertThat(successes).isEqualTo(1);
		}
		assertThat(repository.count()).isEqualTo(1);
	}
}

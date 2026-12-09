package com.campusbook.reservation;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.campusbook.reservation.repository.ReservationRepository;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ReservationApiIntegrationTest {

	private static final String ALICE = "Bearer dev:alice@edu.uiz.ac.ma";
	private static final String BOB = "Bearer dev:bob@edu.uiz.ac.ma";

	@Autowired
	private MockMvc mvc;

	@Autowired
	private ReservationRepository repository;

	@BeforeEach
	void clean() {
		repository.deleteAll();
	}

	private static String body(String resourceId, String date, Object start, Object end) {
		return """
				{"resourceId":"%s","resourceName":"Salle A","location":"Bloc A","date":"%s","start":%s,"end":%s}
				""".formatted(resourceId, date, start, end);
	}

	private ResultActions create(String user, String json) throws Exception {
		return mvc.perform(post("/api/reservations")
				.header(HttpHeaders.AUTHORIZATION, user)
				.contentType(MediaType.APPLICATION_JSON)
				.content(json));
	}

	private String createdId(String user, int start, int end) throws Exception {
		String response = create(user, body("1", "2026-12-10", start, end))
				.andExpect(status().isCreated())
				.andReturn().getResponse().getContentAsString();
		return JsonPath.read(response, "$.id");
	}

	private ResultActions cancel(String user, String id) throws Exception {
		return mvc.perform(patch("/api/reservations/{id}/cancel", id).header(HttpHeaders.AUTHORIZATION, user));
	}

	@Test
	void createsAReservation() throws Exception {
		create(ALICE, body("1", "2026-12-10", 600, 660))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.id").isNotEmpty())
				.andExpect(jsonPath("$.resourceId").value("1"))
				.andExpect(jsonPath("$.resourceName").value("Salle A"))
				.andExpect(jsonPath("$.location").value("Bloc A"))
				.andExpect(jsonPath("$.date").value("2026-12-10"))
				.andExpect(jsonPath("$.start").value(600))
				.andExpect(jsonPath("$.end").value(660))
				.andExpect(jsonPath("$.quantity").value(1))
				.andExpect(jsonPath("$.status").value("CONFIRMED"))
				.andExpect(jsonPath("$.ownerEmail").doesNotExist());
	}

	@ParameterizedTest
	@CsvSource({ "600,660", "570,630", "630,690", "540,720", "615,645" })
	void rejectsOverlapsFromAnotherUser(int start, int end) throws Exception {
		createdId(ALICE, 600, 660);

		create(BOB, body("1", "2026-12-10", start, end))
				.andExpect(status().isConflict())
				.andExpect(jsonPath("$.message").isNotEmpty());
		assertThat(repository.count()).isEqualTo(1);
	}

	@Test
	void rejectsOverlapFromTheSameUser() throws Exception {
		createdId(ALICE, 600, 660);
		create(ALICE, body("1", "2026-12-10", 600, 660)).andExpect(status().isConflict());
	}

	@Test
	void allowsAdjacentSlotsOtherDaysAndOtherResources() throws Exception {
		createdId(ALICE, 600, 660);

		create(BOB, body("1", "2026-12-10", 540, 600)).andExpect(status().isCreated());
		create(BOB, body("1", "2026-12-10", 660, 720)).andExpect(status().isCreated());
		create(BOB, body("1", "2026-12-11", 600, 660)).andExpect(status().isCreated());
		create(BOB, body("2", "2026-12-10", 600, 660)).andExpect(status().isCreated());
	}

	@Test
	void allowsTheSlotAgainAfterCancellation() throws Exception {
		String id = createdId(ALICE, 600, 660);

		cancel(ALICE, id).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("CANCELLED"));

		create(BOB, body("1", "2026-12-10", 600, 660)).andExpect(status().isCreated());
	}

	@Test
	void returnsOnlyTheCurrentUsersReservations() throws Exception {
		String aliceId = createdId(ALICE, 600, 660);
		createdId(BOB, 700, 760);

		mvc.perform(get("/api/reservations/me").header(HttpHeaders.AUTHORIZATION, ALICE))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.length()").value(1))
				.andExpect(jsonPath("$[0].id").value(aliceId));
	}

	@Test
	void forbidsCancellingSomeoneElsesReservation() throws Exception {
		String id = createdId(ALICE, 600, 660);

		cancel(BOB, id).andExpect(status().isForbidden());

		mvc.perform(get("/api/reservations/me").header(HttpHeaders.AUTHORIZATION, ALICE))
				.andExpect(jsonPath("$[0].status").value("CONFIRMED"));
	}

	@Test
	void answers404ForUnknownReservationAnd400ForMalformedId() throws Exception {
		cancel(ALICE, "00000000-0000-0000-0000-000000000000").andExpect(status().isNotFound());
		cancel(ALICE, "abc").andExpect(status().isBadRequest());
	}

	@ParameterizedTest
	@CsvSource({ "-1,60", "600,1441", "660,600", "600,600", "600.5,660", "null,660", "600,null" })
	void rejectsInvalidTimes(String start, String end) throws Exception {
		create(ALICE, body("1", "2026-12-10", start, end)).andExpect(status().isBadRequest());
		assertThat(repository.count()).isZero();
	}

	@Test
	void acceptsTheDayBoundaries() throws Exception {
		create(ALICE, body("1", "2026-12-10", 0, 1440)).andExpect(status().isCreated());
	}

	@Test
	void rejectsInvalidDateAndBrokenJson() throws Exception {
		create(ALICE, body("1", "10/12/2026", 600, 660)).andExpect(status().isBadRequest());
		create(ALICE, "{").andExpect(status().isBadRequest());
	}

	@Test
	void requiresAuthentication() throws Exception {
		mvc.perform(get("/api/reservations/me"))
				.andExpect(status().isUnauthorized())
				.andExpect(header().string(HttpHeaders.WWW_AUTHENTICATE, "Bearer"));
		create("Bearer not-a-dev-token", body("1", "2026-12-10", 600, 660)).andExpect(status().isUnauthorized());
	}

	@Test
	void allowsTheReactOriginAndExposesHealth() throws Exception {
		mvc.perform(options("/api/reservations/x/cancel")
				.header(HttpHeaders.ORIGIN, "http://localhost:5173")
				.header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "PATCH")
				.header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS, "authorization"))
				.andExpect(status().isOk())
				.andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://localhost:5173"));
		mvc.perform(get("/api/health")).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("UP"));
	}
}

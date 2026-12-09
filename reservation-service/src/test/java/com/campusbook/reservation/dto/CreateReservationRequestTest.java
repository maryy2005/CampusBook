package com.campusbook.reservation.dto;

import static org.assertj.core.api.Assertions.assertThat;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import java.time.LocalDate;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class CreateReservationRequestTest {

	private static ValidatorFactory factory;
	private static Validator validator;

	@BeforeAll
	static void open() {
		factory = Validation.buildDefaultValidatorFactory();
		validator = factory.getValidator();
	}

	@AfterAll
	static void close() {
		factory.close();
	}

	@ParameterizedTest
	@CsvSource({ "0,1440,true", "600,660,true", "-1,60,false", "600,1441,false", "660,600,false", "600,600,false" })
	void validatesTimes(int start, int end, boolean valid) {
		var request = new CreateReservationRequest("1", "Salle A", "Bloc A", LocalDate.of(2026, 12, 10), start, end);

		assertThat(validator.validate(request).isEmpty()).isEqualTo(valid);
	}
}

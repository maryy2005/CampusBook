package com.campusbook.reservation.service;

import java.time.LocalDate;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/** Only for tests on H2, which has no advisory locks. Never use it with real users. */
@Component
@ConditionalOnProperty(name = "app.reservation.lock", havingValue = "none")
public class NoOpResourceSlotLock implements ResourceSlotLock {

	@Override
	public void lock(String resourceId, LocalDate date) {
		// Intentionally empty.
	}
}

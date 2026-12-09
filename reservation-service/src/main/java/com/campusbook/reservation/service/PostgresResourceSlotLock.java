package com.campusbook.reservation.service;

import jakarta.persistence.EntityManager;
import java.time.LocalDate;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/** PostgreSQL advisory lock. Works across several instances of this service. */
@Component
@ConditionalOnProperty(name = "app.reservation.lock", havingValue = "postgres", matchIfMissing = true)
public class PostgresResourceSlotLock implements ResourceSlotLock {

	private final EntityManager entityManager;

	public PostgresResourceSlotLock(EntityManager entityManager) {
		this.entityManager = entityManager;
	}

	@Override
	public void lock(String resourceId, LocalDate date) {
		// The outer select gives Hibernate an integer to read: the lock function returns void.
		entityManager
				.createNativeQuery("select 1 from (select pg_advisory_xact_lock(hashtextextended(:key, 0))) as l")
				.setParameter("key", resourceId + "|" + date)
				.getSingleResult();
	}
}

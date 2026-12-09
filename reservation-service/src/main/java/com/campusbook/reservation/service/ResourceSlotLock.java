package com.campusbook.reservation.service;

import java.time.LocalDate;

/**
 * Serialises bookings of one resource on one day, so that two simultaneous requests
 * cannot both pass the overlap check. The lock lasts until the transaction ends.
 */
public interface ResourceSlotLock {

	void lock(String resourceId, LocalDate date);
}

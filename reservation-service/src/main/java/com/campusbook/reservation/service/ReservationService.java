package com.campusbook.reservation.service;

import com.campusbook.reservation.dto.CreateReservationRequest;
import com.campusbook.reservation.dto.ReservationResponse;
import com.campusbook.reservation.entity.Reservation;
import com.campusbook.reservation.entity.ReservationStatus;
import com.campusbook.reservation.exception.ForbiddenOperationException;
import com.campusbook.reservation.exception.ReservationConflictException;
import com.campusbook.reservation.exception.ReservationNotFoundException;
import com.campusbook.reservation.repository.ReservationRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReservationService {

	private final ReservationRepository repository;
	private final ResourceSlotLock slotLock;

	public ReservationService(ReservationRepository repository, ResourceSlotLock slotLock) {
		this.repository = repository;
		this.slotLock = slotLock;
	}

	@Transactional(readOnly = true)
	public List<ReservationResponse> findMine(String ownerEmail) {
		return repository.findByOwnerEmailOrderByDateAscStartAsc(ownerEmail).stream()
				.map(ReservationResponse::from)
				.toList();
	}

	// READ_COMMITTED: the overlap query must see what was committed while we waited for the lock.
	@Transactional(isolation = Isolation.READ_COMMITTED)
	public ReservationResponse create(CreateReservationRequest request, String ownerEmail) {
		slotLock.lock(request.resourceId(), request.date());

		if (repository.existsOverlap(request.resourceId(), request.date(), request.start(), request.end(),
				ReservationStatus.CONFIRMED)) {
			throw new ReservationConflictException("Ce créneau est déjà réservé pour cette ressource.");
		}

		Reservation reservation = new Reservation(request.resourceId(), request.resourceName(),
				request.location(), request.date(), request.start(), request.end(), ownerEmail);
		return ReservationResponse.from(repository.save(reservation));
	}

	/** Cancelling an already cancelled reservation succeeds and changes nothing. */
	@Transactional
	public ReservationResponse cancel(UUID id, String ownerEmail) {
		Reservation reservation = repository.findById(id)
				.orElseThrow(() -> new ReservationNotFoundException("Réservation introuvable."));
		if (!reservation.isOwnedBy(ownerEmail)) {
			throw new ForbiddenOperationException("Vous ne pouvez annuler que vos propres réservations.");
		}
		reservation.cancel();
		return ReservationResponse.from(reservation);
	}
}

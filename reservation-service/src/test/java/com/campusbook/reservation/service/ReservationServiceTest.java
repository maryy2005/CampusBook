package com.campusbook.reservation.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.campusbook.reservation.dto.CreateReservationRequest;
import com.campusbook.reservation.entity.Reservation;
import com.campusbook.reservation.entity.ReservationStatus;
import com.campusbook.reservation.exception.ForbiddenOperationException;
import com.campusbook.reservation.exception.ReservationConflictException;
import com.campusbook.reservation.repository.ReservationRepository;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InOrder;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ReservationServiceTest {

	private static final LocalDate DATE = LocalDate.of(2026, 12, 10);
	private static final CreateReservationRequest REQUEST =
			new CreateReservationRequest("1", "Salle A", "Bloc A", DATE, 600, 660);

	@Mock
	private ReservationRepository repository;

	@Mock
	private ResourceSlotLock slotLock;

	private ReservationService service;

	@BeforeEach
	void setUp() {
		service = new ReservationService(repository, slotLock);
	}

	@Test
	void locksBeforeCheckingThenSaves() {
		when(repository.save(any(Reservation.class))).thenAnswer(call -> call.getArgument(0));

		var created = service.create(REQUEST, "alice@edu.uiz.ac.ma");

		assertThat(created.status()).isEqualTo(ReservationStatus.CONFIRMED);
		assertThat(created.quantity()).isEqualTo(1);
		InOrder order = inOrder(slotLock, repository);
		order.verify(slotLock).lock("1", DATE);
		order.verify(repository).existsOverlap("1", DATE, 600, 660, ReservationStatus.CONFIRMED);
		order.verify(repository).save(any(Reservation.class));
	}

	@Test
	void doesNotSaveWhenTheSlotIsTaken() {
		when(repository.existsOverlap("1", DATE, 600, 660, ReservationStatus.CONFIRMED)).thenReturn(true);

		assertThatThrownBy(() -> service.create(REQUEST, "alice@edu.uiz.ac.ma"))
				.isInstanceOf(ReservationConflictException.class);
		verify(repository, never()).save(any(Reservation.class));
	}

	@Test
	void onlyTheOwnerCanCancel() {
		UUID id = UUID.randomUUID();
		Reservation reservation = new Reservation("1", "Salle A", "Bloc A", DATE, 600, 660, "alice@edu.uiz.ac.ma");
		when(repository.findById(id)).thenReturn(Optional.of(reservation));

		assertThatThrownBy(() -> service.cancel(id, "bob@edu.uiz.ac.ma"))
				.isInstanceOf(ForbiddenOperationException.class);
		assertThat(reservation.getStatus()).isEqualTo(ReservationStatus.CONFIRMED);

		assertThat(service.cancel(id, "alice@edu.uiz.ac.ma").status()).isEqualTo(ReservationStatus.CANCELLED);
	}
}

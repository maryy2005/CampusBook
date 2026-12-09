package com.campusbook.reservation.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "reservations", indexes = {
		@Index(name = "idx_reservations_slot", columnList = "resource_id, reservation_date"),
		@Index(name = "idx_reservations_owner", columnList = "owner_email")
})
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Reservation {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	private UUID id;

	@Column(name = "resource_id", nullable = false, length = 100)
	private String resourceId;

	@Column(name = "resource_name", nullable = false, length = 200)
	private String resourceName;

	@Column(nullable = false, length = 200)
	private String location;

	@Column(name = "reservation_date", nullable = false)
	private LocalDate date;

	/** Minutes since midnight. The column is not called "end" because that is an SQL keyword. */
	@Column(name = "start_minute", nullable = false)
	private int start;

	@Column(name = "end_minute", nullable = false)
	private int end;

	@Column(nullable = false)
	private int quantity;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 20)
	private ReservationStatus status;

	@Column(name = "owner_email", nullable = false, length = 320)
	private String ownerEmail;

	@Column(name = "created_at", nullable = false, updatable = false)
	private Instant createdAt;

	/** A new reservation is always confirmed and for one unit. */
	public Reservation(String resourceId, String resourceName, String location, LocalDate date,
			int start, int end, String ownerEmail) {
		this.resourceId = resourceId;
		this.resourceName = resourceName;
		this.location = location;
		this.date = date;
		this.start = start;
		this.end = end;
		this.ownerEmail = ownerEmail;
		this.quantity = 1;
		this.status = ReservationStatus.CONFIRMED;
		this.createdAt = Instant.now();
	}

	public boolean isOwnedBy(String email) {
		return ownerEmail.equalsIgnoreCase(email);
	}

	public void cancel() {
		this.status = ReservationStatus.CANCELLED;
	}
}

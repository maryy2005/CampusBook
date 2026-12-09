package com.campusbook.reservation.repository;

import com.campusbook.reservation.entity.Reservation;
import com.campusbook.reservation.entity.ReservationStatus;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ReservationRepository extends JpaRepository<Reservation, UUID> {

	List<Reservation> findByOwnerEmailOrderByDateAscStartAsc(String ownerEmail);

	/** Overlap rule: existing.start < new.end AND existing.end > new.start, for ALL users. */
	@Query("""
			select count(r) > 0 from Reservation r
			where r.resourceId = :resourceId
			  and r.date = :date
			  and r.status = :status
			  and r.start < :end
			  and r.end > :start
			""")
	boolean existsOverlap(@Param("resourceId") String resourceId, @Param("date") LocalDate date,
			@Param("start") int start, @Param("end") int end, @Param("status") ReservationStatus status);
}

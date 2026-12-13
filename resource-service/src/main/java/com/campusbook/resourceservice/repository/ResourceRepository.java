
package com.campusbook.resourceservice.repository;

import com.campusbook.resourceservice.entity.Resource;
import com.campusbook.resourceservice.entity.ResourceCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ResourceRepository extends JpaRepository<Resource, String> {

    List<Resource> findByCategory(ResourceCategory category);

    List<Resource> findByNameContainingIgnoreCase(String name);

    List<Resource> findByCategoryAndNameContainingIgnoreCase(
            ResourceCategory category,
            String name
    );
}

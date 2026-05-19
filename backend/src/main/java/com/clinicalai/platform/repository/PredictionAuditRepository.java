package com.clinicalai.platform.repository;

import com.clinicalai.platform.model.PredictionAudit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface PredictionAuditRepository extends JpaRepository<PredictionAudit, UUID> {
    // Spring Data JPA handles the implementation automatically
}
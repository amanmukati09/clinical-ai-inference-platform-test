package com.clinicalai.platform.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "prediction_audit_logs")
@Data
@NoArgsConstructor
public class PredictionAudit {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    // We store the ID of the encounter/patient to link back to the EHR
    @Column(name = "encounter_id", nullable = false)
    private String encounterId;

    // The risk score returned by the ML model
    @Column(name = "risk_score", nullable = false)
    private Double riskScore;

    @Column(name = "risk_category", nullable = false)
    private String riskCategory;

    @Column(name = "confidence", nullable = false)
    private String confidence;

    // Store the exact model version used for this prediction
    @Column(name = "model_version", nullable = false)
    private String modelVersion;

    // Store the raw JSON input that was sent to the model for absolute reproducibility
    @Column(name = "raw_input_features", columnDefinition = "TEXT", nullable = false)
    private String rawInputFeatures;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
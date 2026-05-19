package com.clinicalai.platform.service;

import com.clinicalai.platform.dto.InferenceRequest;
import com.clinicalai.platform.dto.MlPredictionResponse;
import com.clinicalai.platform.model.PredictionAudit;
import com.clinicalai.platform.repository.PredictionAuditRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

@Service
@RequiredArgsConstructor
@Slf4j
public class InferenceOrchestrationService {

    private final PredictionAuditRepository auditRepository;
    private final ObjectMapper objectMapper;
    private final WebClient.Builder webClientBuilder;

    @Value("${ml.service.base-url}")
    private String mlServiceUrl;

    public Mono<MlPredictionResponse> processClinicalInference(InferenceRequest request) {
        log.info("Initiating readmission inference for encounter: {}", request.getEncounterId());

        // Call the FastAPI PyTorch model
        return webClientBuilder.build()
                .post()
                .uri(mlServiceUrl + "/predict")
                .bodyValue(request.getPatientData())
                .retrieve()
                .bodyToMono(MlPredictionResponse.class)
                .doOnSuccess(response -> auditPrediction(request, response))
                .doOnError(error -> log.error("Failed to get prediction from ML service: ", error));
    }

    private void auditPrediction(InferenceRequest request, MlPredictionResponse response) {
        try {
            PredictionAudit audit = new PredictionAudit();
            audit.setEncounterId(request.getEncounterId());
            audit.setRiskScore(response.getReadmission_risk_score());
            audit.setRiskCategory(response.getRisk_category());
            audit.setConfidence(response.getConfidence());
            audit.setModelVersion(response.getModel_version());
            
            // Serialize the raw clinical inputs into a string so we have an exact, immutable record
            audit.setRawInputFeatures(objectMapper.writeValueAsString(request.getPatientData()));

            auditRepository.save(audit);
            log.info("Successfully audited prediction for encounter: {}", request.getEncounterId());
        } catch (JsonProcessingException e) {
            log.error("Failed to serialize input features for audit log", e);
        }
    }
}
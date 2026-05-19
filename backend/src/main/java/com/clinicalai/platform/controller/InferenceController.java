package com.clinicalai.platform.controller;

import com.clinicalai.platform.dto.InferenceRequest;
import com.clinicalai.platform.dto.MlPredictionResponse;
import com.clinicalai.platform.service.InferenceOrchestrationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/api/v1/inference")
@RequiredArgsConstructor
@CrossOrigin(origins = "*") // Allows our Next.js frontend to talk to this API
public class InferenceController {

    private final InferenceOrchestrationService inferenceService;

    @PostMapping("/predict")
    public Mono<ResponseEntity<MlPredictionResponse>> getPrediction(@RequestBody InferenceRequest request) {
        return inferenceService.processClinicalInference(request)
                .map(ResponseEntity::ok)
                .defaultIfEmpty(ResponseEntity.badRequest().build());
    }
}
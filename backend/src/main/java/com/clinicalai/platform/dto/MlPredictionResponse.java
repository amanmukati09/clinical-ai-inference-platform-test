package com.clinicalai.platform.dto;

import lombok.Data;

@Data
public class MlPredictionResponse {
    private Double readmission_risk_score;
    private String risk_category;
    private Boolean flag_for_intervention;
    private String confidence;
    private Double inference_time_ms;
    private String model_version;
}
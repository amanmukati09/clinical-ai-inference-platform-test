package com.clinicalai.platform.dto;

import lombok.Data;
import java.util.Map;

@Data
public class InferenceRequest {
    // Unique ID linking this prediction to the patient's Electronic Health Record (EHR)
    private String encounterId; 
    
    // The raw 42 clinical features we will forward to the PyTorch model
    private Map<String, Object> patientData; 
}
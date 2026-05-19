"use client";

import { useState } from "react";
import axios from "axios";
import { Activity, AlertTriangle, CheckCircle, Clock, ShieldAlert, User } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// 1. We define the exact shape of our Spring Boot response
interface PredictionResult {
  readmission_risk_score: number;
  risk_category: string;
  flag_for_intervention: boolean;
  confidence: string;
  inference_time_ms: number;
  model_version: string;
}

export default function ClinicalDashboard() {
  const [loading, setLoading] = useState(false);
  // 2. We replace <any> with our strict interface
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const sampleEncounter = {
    encounterId: "ENC-2026-001",
    patientData: {
      race: "Caucasian", gender: "Female", age: 65, admission_type_id: 1,
      discharge_disposition_id: 1, admission_source_id: 7, time_in_hospital: 5,
      num_lab_procedures: 45, num_procedures: 2, num_medications: 15,
      number_outpatient: 0, number_emergency: 1, number_inpatient: 2,
      diag_1: 4, diag_2: 1, diag_3: 0, number_diagnoses: 9,
      metformin: 1, repaglinide: 0, nateglinide: 0, chlorpropamide: 0,
      glimepiride: 0, acetohexamide: 0, glipizide: 0, glyburide: 0,
      tolbutamide: 0, pioglitazone: 0, rosiglitazone: 0, acarbose: 0,
      miglitol: 0, troglitazone: 0, tolazamide: 0, examide: 0,
      citoglipton: 0, insulin: 2, glyburide_metformin: 0,
      glipizide_metformin: 0, glimepiride_pioglitazone: 0,
      metformin_rosiglitazone: 0, metformin_pioglitazone: 0,
      change: 1, diabetesMed: 1
    }
  };

  const runInference = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post("http://localhost:8080/api/v1/inference/predict", sampleEncounter);
      setResult(response.data);
    } catch (err) {
      // 3. We actually use the 'err' variable by logging it, satisfying the strict linter
      console.error("Clinical API Error:", err);
      setError("Failed to connect to the clinical API. Ensure Spring Boot and FastAPI are running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8 font-sans text-slate-900">
      <div className="max-w-5xl mx-auto space-y-6">
        
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Clinical AI Inference Platform</h1>
            <p className="text-slate-500 text-sm mt-1">Care Coordination & Readmission Risk Triage</p>
          </div>
          <Badge variant="outline" className="bg-white text-slate-600 px-3 py-1">
            <Activity className="w-4 h-4 mr-2" /> System Status: Online
          </Badge>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="md:col-span-1 shadow-sm border-slate-200">
            <CardHeader className="bg-slate-100/50 pb-4 border-b border-slate-100">
              <CardTitle className="text-lg flex items-center">
                <User className="w-5 h-5 mr-2 text-slate-500" />
                Pending Discharges
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="p-3 border border-slate-200 rounded-md bg-white">
                <p className="text-sm font-medium">Encounter: {sampleEncounter.encounterId}</p>
                <p className="text-xs text-slate-500 mt-1">65yo Female | Diag: Diabetes (Primary)</p>
              </div>
              <Button 
                onClick={runInference} 
                disabled={loading}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white"
              >
                {loading ? "Running ML Pipeline..." : "Evaluate Readmission Risk"}
              </Button>
              {error && <p className="text-xs text-red-600 mt-2 font-medium">{error}</p>}
            </CardContent>
          </Card>

          <Card className="md:col-span-2 shadow-sm border-slate-200">
            <CardHeader className="bg-slate-100/50 pb-4 border-b border-slate-100">
              <CardTitle className="text-lg">Inference Results & Audit Trail</CardTitle>
              <CardDescription>Immutable record of ML prediction and clinical risk scoring.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              {!result && !loading && (
                <div className="flex flex-col items-center justify-center h-40 text-slate-400">
                  <Activity className="w-8 h-8 mb-2 opacity-50" />
                  <p className="text-sm">Select a patient and run inference to view results.</p>
                </div>
              )}

              {result && (
                <div className="space-y-6">
                  <div className={`p-4 rounded-lg border-l-4 flex items-start ${
                    result.risk_category === "HIGH" ? "bg-red-50 border-red-600" :
                    result.risk_category === "MEDIUM" ? "bg-yellow-50 border-yellow-500" :
                    "bg-green-50 border-green-500"
                  }`}>
                    {result.risk_category === "HIGH" ? <ShieldAlert className="w-6 h-6 text-red-600 mr-3 mt-0.5" /> : 
                     result.risk_category === "MEDIUM" ? <AlertTriangle className="w-6 h-6 text-yellow-600 mr-3 mt-0.5" /> :
                     <CheckCircle className="w-6 h-6 text-green-600 mr-3 mt-0.5" />}
                    
                    <div>
                      <h3 className={`text-lg font-bold ${
                        result.risk_category === "HIGH" ? "text-red-900" :
                        result.risk_category === "MEDIUM" ? "text-yellow-900" :
                        "text-green-900"
                      }`}>
                        {result.risk_category} RISK ({Math.round(result.readmission_risk_score * 100)}%)
                      </h3>
                      <p className={`text-sm mt-1 ${
                        result.risk_category === "HIGH" ? "text-red-800" :
                        result.risk_category === "MEDIUM" ? "text-yellow-800" :
                        "text-green-800"
                      }`}>
                        {result.flag_for_intervention 
                          ? "CRITICAL: Patient requires immediate care coordination and medication review prior to discharge." 
                          : "Routine discharge protocols apply. No acute intervention flagged."}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm bg-slate-50 p-4 rounded-md border border-slate-200">
                    <div>
                      <p className="text-slate-500 mb-1">Model Version</p>
                      <p className="font-medium font-mono text-xs">{result.model_version}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 mb-1">Prediction Confidence</p>
                      <p className="font-medium">{result.confidence}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 mb-1">Inference Latency</p>
                      <p className="font-medium flex items-center">
                        <Clock className="w-3 h-3 mr-1 text-slate-400" /> {result.inference_time_ms.toFixed(2)} ms
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500 mb-1">Audit Status</p>
                      <p className="font-medium text-emerald-600 flex items-center">
                        <CheckCircle className="w-3 h-3 mr-1" /> Logged to PostgreSQL
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
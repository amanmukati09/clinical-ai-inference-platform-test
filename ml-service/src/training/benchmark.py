"""
Classical Model Benchmarking for 30-day diabetic readmission prediction.
Compares Random Forest, XGBoost, CatBoost, and a Voting Ensemble.
"""
import os
import logging
import numpy as np
import pickle
from xgboost import XGBClassifier
from catboost import CatBoostClassifier
from sklearn.ensemble import RandomForestClassifier, VotingClassifier
from sklearn.metrics import roc_auc_score, f1_score, classification_report, confusion_matrix

logging.basicConfig(level=logging.INFO, format='%(levelname)s: %(message)s')
logger = logging.getLogger(__name__)

class BenchmarkConfig:
    DATA_DIR = '/home/aman/clinical-ai-platform/data/processed'
    MODEL_OUT_DIR = '/home/aman/clinical-ai-platform/ml-service/models'
    RANDOM_SEED = 42
    # ~90k negative / ~11k positive = ~8x imbalance
    POS_WEIGHT = 8.0 

def load_processed_data(data_dir: str):
    logger.info(f"Loading data from {data_dir}...")
    X_train = np.load(os.path.join(data_dir, 'X_train.npy'))
    X_test = np.load(os.path.join(data_dir, 'X_test.npy'))
    y_train = np.load(os.path.join(data_dir, 'y_train.npy'))
    y_test = np.load(os.path.join(data_dir, 'y_test.npy'))
    logger.info(f"Train shape: {X_train.shape}, Test shape: {X_test.shape}")
    return X_train, X_test, y_train, y_test

def evaluate_model(name, model, X_test, y_test):
    logger.info(f"\n{'='*40}")
    logger.info(f"Evaluating: {name}")
    
    preds = model.predict(X_test)
    probs = model.predict_proba(X_test)[:, 1]
    
    auc = roc_auc_score(y_test, probs)
    f1 = f1_score(y_test, preds)
    
    logger.info(f"Test AUC: {auc:.4f}")
    logger.info(f"Test F1:  {f1:.4f}")
    logger.info("\nConfusion Matrix:")
    logger.info(f"\n{confusion_matrix(y_test, preds)}")
    logger.info("\nClassification Report:")
    logger.info(f"\n{classification_report(y_test, preds)}")
    
    return auc

def run_benchmark():
    X_train, X_test, y_train, y_test = load_processed_data(BenchmarkConfig.DATA_DIR)
    
    models = {
        "Random Forest": RandomForestClassifier(
            n_estimators=200, 
            max_depth=10, 
            class_weight={0: 1, 1: BenchmarkConfig.POS_WEIGHT},
            random_state=BenchmarkConfig.RANDOM_SEED,
            n_jobs=-1
        ),
        "XGBoost": XGBClassifier(
            n_estimators=200,
            max_depth=6,
            learning_rate=0.05,
            scale_pos_weight=BenchmarkConfig.POS_WEIGHT,
            random_state=BenchmarkConfig.RANDOM_SEED,
            n_jobs=-1,
            eval_metric='auc'
        ),
        "CatBoost": CatBoostClassifier(
            iterations=200,
            depth=6,
            learning_rate=0.05,
            class_weights=[1, BenchmarkConfig.POS_WEIGHT],
            random_seed=BenchmarkConfig.RANDOM_SEED,
            verbose=0
        )
    }

    best_auc = 0
    best_model_name = ""
    best_model = None

    # Train individual models
    for name, model in models.items():
        logger.info(f"Training {name}...")
        model.fit(X_train, y_train)
        auc = evaluate_model(name, model, X_test, y_test)
        
        if auc > best_auc:
            best_auc = auc
            best_model_name = name
            best_model = model

    # Train Ensemble (Soft Voting)
    logger.info("Training Voting Ensemble (XGBoost + CatBoost + RF)...")
    ensemble = VotingClassifier(
        estimators=[
            ('rf', models["Random Forest"]), 
            ('xgb', models["XGBoost"]), 
            ('cat', models["CatBoost"])
        ],
        voting='soft'
    )
    ensemble.fit(X_train, y_train)
    ensemble_auc = evaluate_model("Voting Ensemble", ensemble, X_test, y_test)

    if ensemble_auc > best_auc:
        best_auc = ensemble_auc
        best_model_name = "Voting Ensemble"
        best_model = ensemble

    logger.info(f"\n{'='*40}")
    logger.info(f"WINNER: {best_model_name} with AUC: {best_auc:.4f}")
    
    # Save the winning model
    model_path = os.path.join(BenchmarkConfig.MODEL_OUT_DIR, 'best_classical_model.pkl')
    with open(model_path, 'wb') as f:
        pickle.dump(best_model, f)
    logger.info(f"Saved winning model to {model_path}")

if __name__ == '__main__':
    run_benchmark()
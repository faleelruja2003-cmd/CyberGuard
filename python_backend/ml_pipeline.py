"""
Modular scikit-learn ML pipeline for CyberGuard.
Supports TF-IDF (word + character n-grams) + Logistic Regression and Linear SVM,
plus zero-leakage evaluation metrics per language slice.
"""
from typing import Any, Dict, List
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.svm import LinearSVC
from sklearn.calibration import CalibratedClassifierCV
from sklearn.pipeline import FeatureUnion, Pipeline
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix


class CyberGuardMLPipeline:
    def __init__(self, architecture: str = "tfidf_logreg") -> None:
        self.active_architecture = architecture
        self.pipeline: Pipeline | None = None
        self.is_trained = False

    def build_pipeline(self) -> Pipeline:
        features = FeatureUnion(
            [
                ("word", TfidfVectorizer(analyzer="word", ngram_range=(1, 2), min_df=2, sublinear_tf=True)),
                ("char", TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), min_df=2, sublinear_tf=True)),
            ]
        )
        if self.active_architecture == "tfidf_svm":
            clf = CalibratedClassifierCV(LinearSVC(class_weight="balanced"), cv=3)
        else:
            clf = LogisticRegression(max_iter=1000, class_weight="balanced", C=1.2)
        return Pipeline([("features", features), ("clf", clf)])

    def train(self, train_df: pd.DataFrame) -> None:
        """Train strictly on the verified training split (label column: 1=scam, 0=legitimate)."""
        self.pipeline = self.build_pipeline()
        self.pipeline.fit(train_df["text"].astype(str), train_df["label"].astype(int))
        self.is_trained = True

    def evaluate_by_language(self, test_df: pd.DataFrame) -> List[Dict[str, Any]]:
        if not self.is_trained or self.pipeline is None:
            raise RuntimeError("Pipeline must be trained before evaluation.")
        results: List[Dict[str, Any]] = []
        slices = ["all"] + sorted(test_df["language"].unique().tolist())
        for lang in slices:
            subset = test_df if lang == "all" else test_df[test_df["language"] == lang]
            y_true = subset["label"].astype(int)
            y_pred = self.pipeline.predict(subset["text"].astype(str))
            tn, fp, fn, tp = confusion_matrix(y_true, y_pred, labels=[0, 1]).ravel()
            results.append(
                {
                    "language_slice": lang,
                    "sample_count": int(len(subset)),
                    "accuracy": round(float(accuracy_score(y_true, y_pred)) * 100, 2),
                    "precision": round(float(precision_score(y_true, y_pred, zero_division=0)) * 100, 2),
                    "recall": round(float(recall_score(y_true, y_pred, zero_division=0)) * 100, 2),
                    "f1": round(float(f1_score(y_true, y_pred, zero_division=0)) * 100, 2),
                    "fpr": round(float(fp / (fp + tn)) * 100, 2) if (fp + tn) else 0.0,
                    "fnr": round(float(fn / (fn + tp)) * 100, 2) if (fn + tp) else 0.0,
                    "confusion_matrix": {"tp": int(tp), "tn": int(tn), "fp": int(fp), "fn": int(fn)},
                }
            )
        return results

    def predict(self, text: str) -> Dict[str, Any]:
        if not self.is_trained or self.pipeline is None:
            raise RuntimeError("Model is not trained.")
        proba = float(self.pipeline.predict_proba([text])[0][1])
        return {
            "probability_scam": round(proba, 4),
            "predicted_label": "scam" if proba >= 0.5 else "legitimate",
            "architecture": self.active_architecture,
        }

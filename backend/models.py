
import pickle
import os
import warnings

warnings.filterwarnings('ignore', category=UserWarning)


def _patch_sklearn_compat():
    """Poke a couple of private attributes that newer scikit-learn versions
    renamed but older pickles still expect. Without these, unpickling an
    older pipeline raises an AttributeError."""
    import sklearn.compose._column_transformer as cct
    if not hasattr(cct, '_RemainderColsList'):
        class _RemainderColsList(list):
            pass
        cct._RemainderColsList = _RemainderColsList

    import sklearn.pipeline as pipe
    if not hasattr(pipe, '_verbose_func'):
        pipe._verbose_func = lambda *a, **kw: None


_patch_sklearn_compat()


def load_model(path: str) -> dict:
    """Deserialize a model artifact from disk."""
    with open(path, 'rb') as f:
        return pickle.load(f)


class ModelRegistry:
    """Loads both models once and exposes `predict_stress` / `predict_health_risk`."""

    def __init__(self, base_dir: str):
        self.stress_model = None
        self.health_model = None
        self.base_dir = base_dir
        self._load()

    def _load(self):
        stress_path = os.path.join(self.base_dir, 'neurocare_stress_model.pkl')
        health_path = os.path.join(self.base_dir, 'neurocare_health_risk_model.pkl')
        self.stress_model = load_model(stress_path)
        self.health_model = load_model(health_path)
        print(f"Loaded stress model: {self.stress_model['model_name']} "
              f"(accuracy: {self.stress_model['test_accuracy']:.4f})")
        print(f"Loaded health model: {self.health_model['model_name']} "
              f"(accuracy: {self.health_model['test_accuracy']:.4f})")

    def predict_stress(self, features: dict) -> dict:
        """Predict a stress level (High / Moderate / Low) plus probabilities."""
        import pandas as pd
        feature_keys = self.stress_model['features']
        row = {k: features.get(k, '') for k in feature_keys}
        df = pd.DataFrame([row])

        model = self.stress_model['model']
        pred = model.predict(df)

        # Some pipelines output encoded integers; decode back to labels.
        if self.stress_model.get('needs_label_decode'):
            pred = self.stress_model['label_encoder'].inverse_transform(pred.astype(int))

        label = pred[0]

        probabilities = {}
        try:
            if hasattr(model, 'predict_proba'):
                proba = model.predict_proba(df)[0]
                classes = list(model.classes_)
                probabilities = {cls: round(float(p), 4) for cls, p in zip(classes, proba)}
        except Exception:
            pass

        return {'stress_level': label, 'probabilities': probabilities}

    def predict_health_risk(self, features: dict) -> dict:
        """Predict whether the user is 'At Risk' or 'Healthy'.

        When probability estimates are available we use a 0.70 confidence
        threshold; otherwise we fall back to the raw hard prediction.
        """
        import pandas as pd
        feature_keys = self.health_model['features']
        row = {k: features.get(k, '') for k in feature_keys}
        df = pd.DataFrame([row])

        model = self.health_model['model']

        def hard_predict():
            pred = model.predict(df)
            if self.health_model.get('needs_label_decode'):
                pred = self.health_model['label_encoder'].inverse_transform(pred.astype(int))
            return pred[0]

        probabilities = {}
        try:
            if hasattr(model, 'predict_proba'):
                proba = model.predict_proba(df)[0]
                classes = list(model.classes_)
                probabilities = {cls: round(float(p), 4) for cls, p in zip(classes, proba)}
            else:
                return {'health_risk': hard_predict(), 'probabilities': {}}
        except Exception:
            return {'health_risk': hard_predict(), 'probabilities': {}}

        at_risk_prob = probabilities.get('At Risk', 0)
        healthy_prob = probabilities.get('Healthy', 0)

        if at_risk_prob >= 0.70:
            label = 'At Risk'
        elif healthy_prob >= 0.70:
            label = 'Healthy'
        elif at_risk_prob > healthy_prob:
            label = 'At Risk'
        else:
            label = 'Healthy'

        return {'health_risk': label, 'probabilities': probabilities}

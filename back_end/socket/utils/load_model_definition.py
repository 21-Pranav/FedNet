import os
import tempfile
import importlib.util
from config import s3_client, S3_BUCKET


def load_model_definition(model_id: str):
    s3_key = f"{model_id}/model_files/model_definition.py"
    with tempfile.TemporaryDirectory() as tmpdirname:
        local_path = os.path.join(tmpdirname, "model.py")
        s3_client.download_file(S3_BUCKET, s3_key, local_path)
        spec = importlib.util.spec_from_file_location(f"model_{model_id}", local_path)
        model_module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(model_module)
        if not hasattr(model_module, "model_definition"):
            raise AttributeError("Model file must have a 'model_definition' function")
        return model_module.model_definition()
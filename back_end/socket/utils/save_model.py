import os
import tempfile
import io
import pickle



def save_model(model) -> (bytes, str):
    if hasattr(model, "save") and callable(model.save):
        with tempfile.TemporaryDirectory() as tmpdir:
            tmp_path = os.path.join(tmpdir, "model.h5")
            model.save(tmp_path)
            with open(tmp_path, "rb") as f:
                return f.read(), ".h5"
    elif hasattr(model, "predict") and hasattr(model, "fit"):
        buf = io.BytesIO()
        pickle.dump(model, buf)
        buf.seek(0)
        return buf.read(), ".pkl"
    else:
        raise TypeError("Unsupported model type for saving.")

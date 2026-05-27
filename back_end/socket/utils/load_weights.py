import pickle
import h5py
import io
import numpy as np


class NumpyFixUnpickler(pickle.Unpickler):
    def find_class(self, module, name):
        if module == "numpy._core":
            module = "numpy.core"
        return super().find_class(module, name)

def safe_pickle_loads(data_bytes):
    return NumpyFixUnpickler(io.BytesIO(data_bytes)).load()

# ---------- UTILS ----------
def load_weights(data_bytes: bytes, ext: str):
    if ext == ".pkl":
        return safe_pickle_loads(data_bytes)
    elif ext == ".h5":
        with h5py.File(io.BytesIO(data_bytes), 'r') as f:
            is_keras = f.attrs.get('is_keras', False)
            if is_keras:
                weights = []
                i = 0
                while f"weight_{i}" in f:
                    weights.append(f[f"weight_{i}"][:])
                    i += 1
                return weights
            else:
                return {k: f[k][:] for k in f.keys()}
    else:
        raise ValueError(f"Unsupported weight file extension: {ext}")

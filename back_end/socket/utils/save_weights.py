import io
import pickle

import h5py
import numpy as np

def save_weights(weights, ext: str) -> bytes:
    buf = io.BytesIO()
    if ext == ".pkl":
        pickle.dump(weights, buf)
    elif ext == ".h5":
        is_keras = isinstance(weights, list)
        with h5py.File(buf, 'w') as f:
            f.attrs['is_keras'] = is_keras
            if is_keras:
                for i, w in enumerate(weights):
                    f.create_dataset(f"weight_{i}", data=w)
            else:
                for k, v in weights.items():
                    f.create_dataset(k, data=np.array(v))
    else:
        raise ValueError(f"Unsupported format for saving weights: {ext}")
    buf.seek(0)
    return buf.read()

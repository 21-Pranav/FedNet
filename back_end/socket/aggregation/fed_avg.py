import numpy as np

def fed_avg(weights_list):
    if not weights_list:
        raise ValueError("Empty weight list provided for aggregation.")

    first = weights_list[0]

    if isinstance(first, list):
        # For Keras-like CNNs: list of numpy arrays
        return [
            np.mean([w[i] for w in weights_list], axis=0)
            for i in range(len(first))
        ]
    
    elif isinstance(first, dict):
        # For Scikit-learn logistic regression or PyTorch: dict of numpy arrays
        aggregated = {}
        for key in first:
            aggregated[key] = np.mean([w[key] for w in weights_list], axis=0)
        return aggregated
    
    else:
        raise TypeError("Unsupported weight format. Expected list or dict of NumPy arrays.")

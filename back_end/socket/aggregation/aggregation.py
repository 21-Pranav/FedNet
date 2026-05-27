import os
import logging
from typing import List
from aggregation.fed_avg import fed_avg

from config import s3_client, S3_BUCKET, metadata_table
from utils import load_model_definition 
from utils import load_weights, save_model, save_weights
from utils.metadata import get_model_metadata

logger = logging.getLogger(__name__)

def trigger_aggregation(model_id: str):
    logger.info(f"Triggering aggregation for model {model_id}")

    try:
        model_meta = get_model_metadata(model_id)
        minClients = model_meta.get("minClients",1)  # Minimum clients required to aggregate
        modelType = model_meta.get("modelType", "CNN").upper()  # Default to CNN if not specified
        prefix = f"{model_id}/weights/"
        
    
        response = s3_client.list_objects_v2(Bucket=S3_BUCKET, Prefix=prefix)
        files = response.get("Contents", [])
        
        # Filter client weight files (assuming exactly 3 slashes: model_id/weights/client_id/filename)
        client_weight_keys = [
                f["Key"]
                for f in files
                if f["Key"].count("/") == 3 and os.path.basename(f["Key"]).startswith("weights")
            ]
        logger.info(f"Found {len(client_weight_keys)} client weight files for aggregation")
        
        if len(client_weight_keys) < minClients:
            logger.info(f"Not enough client weights for aggregation. Required: {minClients}, found: {len(client_weight_keys)}")
            return  # Skip aggregation
        
        ext = os.path.splitext(client_weight_keys[0])[1]
        
        client_weights = []
        for key in client_weight_keys:
            obj = s3_client.get_object(Bucket=S3_BUCKET, Key=key)
            weight_bytes = obj["Body"].read()
            client_weights.append(load_weights.load_weights(weight_bytes, ext))
        
        # Aggregate weights using fed_avg or chosen aggregation_type
        
        aggregated_weights = fed_avg(client_weights)
       
       
        # Load model architecture
        model = load_model_definition.load_model_definition(model_id)

        # Assign aggregated weights based on model type
        if modelType == "CNN":
            # aggregated_weights expected to be list of numpy arrays
            model.set_weights(aggregated_weights)
        elif modelType == "LR":
            # aggregated_weights expected to be dict with 'coef' and 'intercept'
            # Initialize model by fitting dummy data to create coef_ and intercept_ attributes
            import numpy as np
            
            # You need some dummy data to fit (modify accordingly)
            # For example, X_dummy with correct number of features and y_dummy binary
            n_features = aggregated_weights['coef'].shape[1]
            from sklearn.linear_model import LogisticRegression
            import numpy as np
            
            X_dummy = np.zeros((1, n_features))
            y_dummy = np.zeros(1)
            
            model.fit(X_dummy, y_dummy)  # dummy fit to initialize coef_ and intercept_
            model.coef_ = aggregated_weights['coef']
            model.intercept_ = aggregated_weights['intercept']
        elif modelType in ["SVM", "DT"]:
            # For SVM and Decision Tree, you can implement custom aggregation or skip
            raise NotImplementedError(f"Aggregation not implemented for model type {modelType}")
        else:
            raise NotImplementedError(f"Unknown model type {modelType}")
        
        # Save aggregated weights back to S3
        # agg_key = f"{model_id}/aggregated/weights{ext}"
        # agg_bytes = save_model(aggregated_weights, ext)
        # s3_client.put_object(Bucket=S3_BUCKET, Key=agg_key, Body=agg_bytes)
        
        # # Save the trained model back to S3
        # trained_key = f"{model_id}/trained/trained_model{ext}"
        # trained_bytes = save_model(model, ext)
        # s3_client.put_object(Bucket=S3_BUCKET, Key=trained_key, Body=trained_bytes)
        weight_ext = ".pkl"
        model_bytes, model_ext = save_model.save_model(model)
        weights_bytes = save_weights.save_weights(aggregated_weights, weight_ext)

        agg_key = f"{model_id}/aggregated/weights{weight_ext}"
        trained_key = f"{model_id}/trained/trained_model{model_ext}"

        s3_client.put_object(Bucket=S3_BUCKET, Key=agg_key, Body=weights_bytes)
        s3_client.put_object(Bucket=S3_BUCKET, Key=trained_key, Body=model_bytes)
        # Update metadata status

        metadata_table.update_item(
            Key={"modelId": model_id},
            UpdateExpression="SET #st = :trueVal, #tmk = :keyVal",
            ExpressionAttributeNames={
                "#st": "status",
                "#tmk": "trainedModelKey"
            },
            ExpressionAttributeValues={
                ":trueVal": True,
                ":keyVal": trained_key
            }
        )
        
        logger.info(f"[✔] Aggregation complete")
        logger.info(f"[✔] Aggregated weights saved: {agg_key}")
        logger.info(f"[✔] Trained model saved: {trained_key}")
    
    except Exception as e:
        logger.error(f"Aggregation error for model {model_id}: {e}")
        raise

from config import metadata_table

def get_model_metadata(model_id):
    try:
        response = metadata_table.get_item(Key={"modelId": model_id})
        print(response)
        return response.get("Item", {})
    except Exception:
        return {}

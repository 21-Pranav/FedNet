from config import s3_client, S3_BUCKET


def fetch_file_from_s3(key: str) -> str:
    """
    Fetch a UTF-8 encoded text file from S3.

    :param key: S3 object key.
    :return: File content as string.
    """
    try:
        response = s3_client.get_object(Bucket=S3_BUCKET, Key=key)
        return response["Body"].read().decode("utf-8")
    except Exception as e:
        raise RuntimeError(f"Error fetching {key} from S3: {str(e)}")


def fetch_binary_file_from_s3(key: str) -> bytes:
    """
    Fetch a binary file from S3 (e.g., weights, pickle files).

    :param key: S3 object key.
    :return: Binary content as bytes.
    """
    try:
        response = s3_client.get_object(Bucket=S3_BUCKET, Key=key)
        return response["Body"].read()
    except Exception as e:
        raise RuntimeError(f"Error fetching binary file {key} from S3: {str(e)}")


def get_single_file_from_s3_folder(prefix: str) -> str | None:
    """
    Fetch the only file under the given S3 prefix (folder).

    :param prefix: Folder path in S3 (e.g., 'modelId/weights/clientId/')
    :return: Key of the single file if exactly one exists, else None.
    """
    try:
        response = s3_client.list_objects_v2(Bucket=S3_BUCKET, Prefix=prefix)
        if 'Contents' not in response:
            return None

        files = [obj['Key'] for obj in response['Contents'] if not obj['Key'].endswith('/')]
        if len(files) == 1:
            return files[0]
        return None
    except Exception as e:
        raise RuntimeError(f"Error listing files under {prefix} in S3: {str(e)}")

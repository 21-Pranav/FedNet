import boto3
import logging
from botocore.exceptions import ClientError
from config import s3_client, S3_BUCKET

def generate_presigned_url(bucket_name: str, object_key: str, expiration: int = 3600) -> str:
    """
    Generate a presigned URL to download an S3 object.

    :param bucket_name: S3 bucket name
    :param object_key: Full key of the file in S3
    :param expiration: Time in seconds the URL is valid
    :return: Presigned URL as a string
    """
    try:
        url = s3_client.generate_presigned_url(
            'get_object',
            Params={'Bucket': bucket_name, 'Key': object_key},
            ExpiresIn=expiration
        )
        return url
    except ClientError as e:
        logging.error(f"Error generating presigned URL: {e}")
        return None

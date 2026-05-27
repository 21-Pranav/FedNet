import os
import boto3
from dotenv import load_dotenv

load_dotenv()

# AWS Config
S3_BUCKET = os.getenv("S3_BUCKET")
S3_REGION = os.getenv("S3_REGION")
S3_ACCESS_KEY = os.getenv("S3_ACCESS_KEY")
S3_SECRET_KEY = os.getenv("S3_SECRET_KEY")
JWT_SECRET_KEY = "my_super_secret_key_123"

# DynamoDB Table Names
USERS_TABLE_NAME = os.getenv("DYNAMO_USERS_TABLE")
METADATA_TABLE_NAME = os.getenv("DYNAMO_METADATA_TABLE")
PARTICIPATION = os.getenv("DYNAMO_PART_TABLE")
DISCUSSION = os.getenv("DYNAMO_DISCUSSION_TABLE")

# AWS Services
dynamodb = boto3.resource("dynamodb",
    aws_access_key_id=S3_ACCESS_KEY,
    aws_secret_access_key=S3_SECRET_KEY,
    region_name=S3_REGION
)

s3_client = boto3.client("s3",
    aws_access_key_id=S3_ACCESS_KEY,
    aws_secret_access_key=S3_SECRET_KEY,
    region_name=S3_REGION
)



users_table = dynamodb.Table(USERS_TABLE_NAME)
metadata_table = dynamodb.Table(METADATA_TABLE_NAME)
participation = dynamodb.Table(PARTICIPATION)
discussion = dynamodb.Table(DISCUSSION) 

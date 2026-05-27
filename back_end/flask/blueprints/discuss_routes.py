from flask import Flask, Blueprint, request, jsonify
from boto3.dynamodb.conditions import Attr
import boto3
import uuid
from datetime import datetime

app = Flask(__name__)

# Initialize DynamoDB tables
dynamodb = boto3.resource('dynamodb', region_name='us-east-1')  # change region as needed
discussion = dynamodb.Table('discussion')
users_table = dynamodb.Table('users')

discuss_bp = Blueprint('discuss', __name__)

def current_time():
    return datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S')

def get_user_by_session(session_token):
    if not session_token:
        return None
    resp = users_table.scan(
        FilterExpression=Attr('sessionToken').eq(session_token)
    )
    users = resp.get('Items', [])
    if not users:
        return None
    return users[0]

@discuss_bp.route('/discuss/post', methods=['POST'])
def create_post():
    data = request.get_json()
    session_token = data.get('sessionToken')
    user = get_user_by_session(session_token)
    if not user:
        return jsonify({'error': 'Invalid session'}), 401

    content = data.get('content', '').strip()
    if not content:
        return jsonify({'error': 'Content required'}), 400

    post_id = str(uuid.uuid4())
    item = {
        'PK': f'POST#{post_id}',
        'SK': 'META',
        'postId': post_id,
        'userId': user['userId'],
        'username': user.get('username', 'Guest'),
        'content': content,
        'time': current_time(),
        'likes': 0
    }
    discussion.put_item(Item=item)
    return jsonify({'message': 'Post created', 'postId': post_id}), 201

@discuss_bp.route('/discuss/reply', methods=['POST'])
def add_reply():
    data = request.get_json()
    session_token = data.get('sessionToken')
    user = get_user_by_session(session_token)
    if not user:
        return jsonify({'error': 'Invalid session'}), 401

    post_id = data.get('post_id')
    content = data.get('content', '').strip()
    if not post_id or not content:
        return jsonify({'error': 'post_id and content required'}), 400

    reply_id = str(uuid.uuid4())
    item = {
        'PK': f'POST#{post_id}',
        'SK': f'REPLY#{reply_id}',
        'replyId': reply_id,
        'userId': user['userId'],
        'username': user.get('username', 'Guest'),
        'content': content,
        'time': current_time(),
        'likes': 0
    }
    discussion.put_item(Item=item)
    return jsonify({'message': 'Reply added', 'replyId': reply_id}), 201

@discuss_bp.route('/discuss/like', methods=['POST'])
def like_item():
    data = request.get_json()
    session_token = data.get('sessionToken')
    user = get_user_by_session(session_token)
    if not user:
        return jsonify({'error': 'Invalid session'}), 401

    post_id = data.get('post_id')
    reply_id = data.get('reply_id')  # optional

    if not post_id:
        return jsonify({'error': 'post_id required'}), 400

    sk = f'REPLY#{reply_id}' if reply_id else 'META'

    try:
        response = discussion.update_item(
            Key={'PK': f'POST#{post_id}', 'SK': sk},
            UpdateExpression='SET likes = if_not_exists(likes, :zero) + :inc',
            ExpressionAttributeValues={':inc': 1, ':zero': 0},
            ReturnValues='UPDATED_NEW'
        )
        return jsonify({'message': 'Like updated', 'likes': response['Attributes']['likes']}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@discuss_bp.route('/discuss/allposts', methods=['GET'])
def get_all_posts():
    resp = discussion.scan(
        FilterExpression=Attr('SK').eq('META')
    )
    items = resp.get('Items', [])
    # Sort by time descending
    items.sort(key=lambda x: x['time'], reverse=True)
    return jsonify(items)

@discuss_bp.route('/discuss/post/<post_id>', methods=['GET'])
def get_post_and_replies(post_id):
    resp = discussion.query(
        KeyConditionExpression=Key('PK').eq(f'POST#{post_id}')
    )
    items = resp.get('Items', [])
    # Separate post and replies
    post = next((i for i in items if i['SK'] == 'META'), None)
    replies = [i for i in items if i['SK'] != 'META']
    replies.sort(key=lambda x: x['time'])
    return jsonify({'post': post, 'replies': replies})

app.register_blueprint(discuss_bp)

if __name__ == '__main__':
    app.run(debug=True)

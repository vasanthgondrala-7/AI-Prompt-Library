import json
import jwt
import redis
from datetime import datetime, timedelta
from functools import wraps

from django.conf import settings
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from .models import Prompt, Tag

# Redis connection
r = redis.Redis(host=settings.REDIS_HOST, port=settings.REDIS_PORT, db=0, decode_responses=True)


# ─── JWT Utilities ────────────────────────────────────────────────────────────

def generate_token(user):
    payload = {
        'user_id': user.id,
        'username': user.username,
        'exp': datetime.utcnow() + timedelta(days=1),
        'iat': datetime.utcnow(),
    }
    return jwt.encode(payload, settings.JWT_SECRET, algorithm='HS256')


def jwt_required(view_func):
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        auth_header = request.headers.get('Authorization', '')
        if not auth_header.startswith('Bearer '):
            return JsonResponse({'error': 'Authentication required'}, status=401)
        token = auth_header.split(' ')[1]
        try:
            payload = jwt.decode(token, settings.JWT_SECRET, algorithms=['HS256'])
            request.user_payload = payload
        except jwt.ExpiredSignatureError:
            return JsonResponse({'error': 'Token expired'}, status=401)
        except jwt.InvalidTokenError:
            return JsonResponse({'error': 'Invalid token'}, status=401)
        return view_func(request, *args, **kwargs)
    return wrapper


# ─── Auth Endpoints ───────────────────────────────────────────────────────────

@csrf_exempt
@require_http_methods(['POST'])
def login_view(request):
    try:
        data = json.loads(request.body)
    except (json.JSONDecodeError, KeyError):
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

    username = data.get('username', '').strip()
    password = data.get('password', '').strip()

    if not username or not password:
        return JsonResponse({'error': 'Username and password required'}, status=400)

    user = authenticate(username=username, password=password)
    if user is None:
        return JsonResponse({'error': 'Invalid credentials'}, status=401)

    token = generate_token(user)
    return JsonResponse({'token': token, 'username': user.username})


@csrf_exempt
@require_http_methods(['POST'])
def register_view(request):
    try:
        data = json.loads(request.body)
    except (json.JSONDecodeError, KeyError):
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

    username = data.get('username', '').strip()
    password = data.get('password', '').strip()
    email = data.get('email', '').strip()

    if not username or not password:
        return JsonResponse({'error': 'Username and password required'}, status=400)
    if len(password) < 6:
        return JsonResponse({'error': 'Password must be at least 6 characters'}, status=400)
    if User.objects.filter(username=username).exists():
        return JsonResponse({'error': 'Username already exists'}, status=400)

    user = User.objects.create_user(username=username, password=password, email=email)
    token = generate_token(user)
    return JsonResponse({'token': token, 'username': user.username}, status=201)


# ─── Tag Endpoints ────────────────────────────────────────────────────────────

@csrf_exempt
@require_http_methods(['GET'])
def tag_list(request):
    tags = Tag.objects.all()
    return JsonResponse([t.to_dict() for t in tags], safe=False)


# ─── Prompt Endpoints ─────────────────────────────────────────────────────────

@csrf_exempt
def prompt_list(request):
    if request.method == 'GET':
        tag_slug = request.GET.get('tag', None)
        prompts = Prompt.objects.prefetch_related('tags').all()

        if tag_slug:
            prompts = prompts.filter(tags__slug=tag_slug)

        prompts = prompts.order_by('-created_at')
        result = []
        for p in prompts:
            d = p.to_dict()
            # Attach current Redis view count (read-only, no increment)
            key = f'prompt:{p.id}:views'
            count = r.get(key)
            d['view_count'] = int(count) if count else 0
            result.append(d)
        return JsonResponse(result, safe=False)

    elif request.method == 'POST':
        # JWT-protected
        auth_header = request.headers.get('Authorization', '')
        if not auth_header.startswith('Bearer '):
            return JsonResponse({'error': 'Authentication required'}, status=401)
        token = auth_header.split(' ')[1]
        try:
            jwt.decode(token, settings.JWT_SECRET, algorithms=['HS256'])
        except jwt.PyJWTError:
            return JsonResponse({'error': 'Invalid or expired token'}, status=401)

        try:
            data = json.loads(request.body)
        except json.JSONDecodeError:
            return JsonResponse({'error': 'Invalid JSON'}, status=400)

        # Validation
        title = data.get('title', '').strip()
        content = data.get('content', '').strip()
        complexity = data.get('complexity')
        tag_ids = data.get('tag_ids', [])

        errors = {}
        if len(title) < 3:
            errors['title'] = 'Title must be at least 3 characters.'
        if len(content) < 20:
            errors['content'] = 'Content must be at least 20 characters.'
        if complexity is None or not isinstance(complexity, (int, float)) or not (1 <= int(complexity) <= 10):
            errors['complexity'] = 'Complexity must be between 1 and 10.'
        if errors:
            return JsonResponse({'errors': errors}, status=400)

        prompt = Prompt.objects.create(
            title=title,
            content=content,
            complexity=int(complexity),
        )

        if tag_ids:
            tags = Tag.objects.filter(id__in=tag_ids)
            prompt.tags.set(tags)

        return JsonResponse(prompt.to_dict(), status=201)

    return JsonResponse({'error': 'Method not allowed'}, status=405)


@csrf_exempt
@require_http_methods(['GET'])
def prompt_detail(request, prompt_id):
    try:
        prompt = Prompt.objects.prefetch_related('tags').get(id=prompt_id)
    except Prompt.DoesNotExist:
        return JsonResponse({'error': 'Prompt not found'}, status=404)

    key = f'prompt:{prompt.id}:views'
    view_count = r.incr(key)

    return JsonResponse(prompt.to_dict(view_count=view_count))

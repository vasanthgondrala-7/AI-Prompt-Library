#!/bin/bash
set -e

echo "Waiting for PostgreSQL..."
while ! python -c "
import psycopg2, os
psycopg2.connect(
    dbname=os.environ.get('POSTGRES_DB','promptdb'),
    user=os.environ.get('POSTGRES_USER','promptuser'),
    password=os.environ.get('POSTGRES_PASSWORD','promptpassword'),
    host=os.environ.get('POSTGRES_HOST','db'),
    port=os.environ.get('POSTGRES_PORT','5432')
)
" 2>/dev/null; do
  echo "PostgreSQL not ready, sleeping..."
  sleep 2
done
echo "PostgreSQL is ready!"

echo "Running migrations..."
python manage.py migrate --noinput

echo "Creating superuser if not exists..."
python manage.py shell -c "
from django.contrib.auth.models import User
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser('admin','admin@example.com','admin123')
    print('Superuser created: admin / admin123')
else:
    print('Superuser already exists')
"

echo "Seeding default tags..."
python manage.py shell -c "
from prompts.models import Tag
tags = [
    ('Cyberpunk', 'cyberpunk'),
    ('Fantasy', 'fantasy'),
    ('Anime', 'anime'),
    ('Sci-Fi', 'sci-fi'),
    ('Nature', 'nature'),
    ('Portrait', 'portrait'),
    ('Abstract', 'abstract'),
    ('Architecture', 'architecture'),
]
for name, slug in tags:
    Tag.objects.get_or_create(slug=slug, defaults={'name': name})
print('Tags seeded.')
"

echo "Starting server..."
if [ "$DEBUG" = "False" ] || [ "$DEBUG" = "false" ]; then
    echo "Production mode — using gunicorn"
    exec gunicorn config.wsgi:application --bind 0.0.0.0:8000 --workers 2 --timeout 120
else
    echo "Development mode — using Django dev server"
    exec python manage.py runserver 0.0.0.0:8000
fi

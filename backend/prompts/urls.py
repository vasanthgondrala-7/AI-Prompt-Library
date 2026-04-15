from django.urls import path
from . import views

urlpatterns = [
    path('prompts/', views.prompt_list, name='prompt-list'),
    path('prompts/<int:prompt_id>/', views.prompt_detail, name='prompt-detail'),
    path('tags/', views.tag_list, name='tag-list'),
    path('auth/login/', views.login_view, name='login'),
    path('auth/register/', views.register_view, name='register'),
]

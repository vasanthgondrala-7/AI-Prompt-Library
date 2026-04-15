from django.contrib import admin
from .models import Prompt, Tag

@admin.register(Tag)
class TagAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug']
    prepopulated_fields = {'slug': ('name',)}

@admin.register(Prompt)
class PromptAdmin(admin.ModelAdmin):
    list_display = ['title', 'complexity', 'created_at']
    list_filter = ['complexity', 'tags']
    filter_horizontal = ['tags']

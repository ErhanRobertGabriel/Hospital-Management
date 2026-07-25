from django.contrib import admin
from .models import Sectie, Pat

@admin.register(Sectie)
class SectieAdmin(admin.ModelAdmin):
    list_display = ['nume', 'numar_paturi']

@admin.register(Pat)
class PatAdmin(admin.ModelAdmin):
    list_display = ['numar', 'sectie', 'status']
    list_filter = ['status', 'sectie']
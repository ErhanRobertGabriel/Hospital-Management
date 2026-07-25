from django.contrib import admin
from .models import Pacient, Internare, IstoricModificari


@admin.register(Pacient)
class PacientAdmin(admin.ModelAdmin):
    list_display = ['nume', 'prenume', 'CNP', 'sex', 'telefon']
    search_fields = ['nume', 'prenume', 'CNP']

@admin.register(Internare)
class InternareAdmin(admin.ModelAdmin):
    list_display = ['pacient', 'sectie', 'pat', 'status', 'data_internare']
    list_filter = ['status', 'sectie']

@admin.register(IstoricModificari)
class IstoricModificariAdmin(admin.ModelAdmin):
    list_display = ['utilizator', 'actiune', 'model_modificat', 'object_id', 'created_at']
    list_filter = ['actiune', 'model_modificat']
    readonly_fields = ['utilizator', 'actiune', 'model_modificat', 'object_id', 'detalii', 'created_at']
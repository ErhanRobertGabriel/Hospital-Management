from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User

@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ['username', 'email', 'rol', 'is_staff']
    fieldsets = (
        ('Rol', {'fields': ('rol',)}),
    )
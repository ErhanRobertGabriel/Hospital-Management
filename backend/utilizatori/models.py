from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    ROL_CHOICES = [
        ('admin', 'Administrator'),
        ('registratura', 'Registratura'),
        ('medical', 'Personal medical'),
        ('urgente', 'Urgente'),
    ]
    rol = models.CharField(max_length=20, choices=ROL_CHOICES, default='medical')

    def __str__(self):
        return f"{self.username} ({self.get_rol_display()}"
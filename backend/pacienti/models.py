from django.db import models
from resurse.models import Sectie, Pat

class Pacient(models.Model):
    CNP = models.CharField(max_length=13, unique=True)
    nume = models.CharField(max_length=100)
    prenume = models.CharField(max_length=100)
    data_nasterii = models.DateField()
    sex = models.CharField(max_length=1, choices=[('M', 'Masculin'), ('F', 'Feminin')])
    telefon = models.CharField(max_length=15, blank=True)
    email = models.EmailField(blank=True)
    adresa = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.nume} {self.prenume} ({self.CNP})"

    class Meta:
        verbose_name = "Pacient"
        verbose_name_plural = "Pacienti"
        ordering = ['nume', 'prenume']


class Internare(models.Model):
    STATUS_CHOICES = [
        ('activa', 'Activa'),
        ('externata', 'Externata'),
    ]
    pacient = models.ForeignKey(Pacient, on_delete=models.PROTECT, related_name='internari')
    sectie = models.ForeignKey(Sectie, on_delete=models.PROTECT)
    pat = models.ForeignKey(Pat, on_delete=models.PROTECT)
    data_internare = models.DateTimeField(auto_now_add=True)
    data_externare = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='activa')
    diagnostic = models.TextField(blank=True)
    observatii = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.pacient} - {self.sectie} - {self.status}"

    class Meta:
        verbose_name = "Internare"
        verbose_name_plural = "Internari"
        ordering = ['-data_internare']

class IstoricModificari(models.Model):
    ACTIUNE_CHOICES = [
        ('creare', 'Creare'),
        ('modificare', 'Modificare'),
        ('externare', 'Externare'),
    ]
    utilizator = models.ForeignKey(
        'utilizatori.User',
        on_delete=models.SET_NULL,
        null=True
    )
    actiune = models.CharField(max_length=20, choices=ACTIUNE_CHOICES)
    model_modificat = models.CharField(max_length=50)
    object_id = models.PositiveIntegerField()
    detalii = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.utilizator} - {self.actiune} - {self.model_modificat} ({self.created_at})"

    class Meta:
        verbose_name = "Istoric modificare"
        verbose_name_plural = "Istoric modificari"
        ordering = ['-created_at']
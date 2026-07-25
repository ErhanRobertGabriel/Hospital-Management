from django.db import models

class Sectie(models.Model):
    nume = models.CharField(max_length=100, unique=True)
    descriere = models.TextField(blank=True)
    numar_paturi = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.nume

    class Meta:
        verbose_name = "Sectie"
        verbose_name_plural = "Sectii"
        ordering = ['nume']


class Pat(models.Model):
    STATUS_CHOICES = [
        ('liber', 'Liber'),
        ('ocupat', 'Ocupat'),
        ('rezervat', 'Rezervat'),
    ]
    sectie = models.ForeignKey(Sectie, on_delete=models.CASCADE, related_name='paturi')
    numar = models.CharField(max_length=10)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='liber')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Pat {self.numar} - {self.sectie.nume}"

    class Meta:
        verbose_name = "Pat"
        verbose_name_plural = "Paturi"
        ordering = ['sectie', 'numar']
        unique_together = ['sectie', 'numar']
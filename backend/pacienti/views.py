import csv
from django.http import HttpResponse
from rest_framework import viewsets, status
from rest_framework.views import APIView
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.filters import SearchFilter, OrderingFilter
from .models import Pacient, Internare, IstoricModificari
from .serializers import PacientSerializer, InternareSerializer
from .serializers import PacientSerializer, InternareSerializer, IstoricModificariSerializer
from utilizatori.permissions import IsRegistratura, IsMedical
from django.utils import timezone
from utilizatori.permissions import IsRegistraturaOrUrgente

permission_classes = [IsRegistraturaOrUrgente]


class PacientViewSet(viewsets.ModelViewSet):
    queryset = Pacient.objects.all()
    serializer_class = PacientSerializer
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ['nume', 'prenume', 'CNP']
    ordering_fields = ['nume', 'prenume', 'created_at']

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            permission_classes = [IsMedical]
        else:
            permission_classes = [IsRegistraturaOrUrgente]
        return [permission() for permission in permission_classes]

    def perform_create(self, serializer):
        pacient = serializer.save()
        IstoricModificari.objects.create(
            utilizator=self.request.user,
            actiune='creare',
            model_modificat='Pacient',
            object_id=pacient.id,
            detalii=f"Pacient creat: {pacient.nume} {pacient.prenume}"
        )

    def perform_update(self, serializer):
        pacient = serializer.save()
        IstoricModificari.objects.create(
            utilizator=self.request.user,
            actiune='modificare',
            model_modificat='Pacient',
            object_id=pacient.id,
            detalii=f"Pacient modificat: {pacient.nume} {pacient.prenume}"
        )


class InternareViewSet(viewsets.ModelViewSet):
    queryset = Internare.objects.all()
    serializer_class = InternareSerializer
    filter_backends = [SearchFilter, OrderingFilter]
    filterset_fields = ['pacient', 'status']
    search_fields = ['pacient__nume', 'pacient__CNP']
    ordering_fields = ['data_internare', 'status']

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            permission_classes = [IsMedical]
        elif self.action in ['partial_update', 'update']:
            permission_classes = [IsMedical]
        else:
            permission_classes = [IsRegistraturaOrUrgente]
        return [permission() for permission in permission_classes]

    def perform_create(self, serializer):
        internare = serializer.save()
        internare.pat.status = 'ocupat'
        internare.pat.save()
        IstoricModificari.objects.create(
            utilizator=self.request.user,
            actiune='creare',
            model_modificat='Internare',
            object_id=internare.id,
            detalii=f"Internare creata: {internare.pacient} - {internare.sectie}"
        )

    def perform_update(self, serializer):
        internare = serializer.save()
        IstoricModificari.objects.create(
            utilizator=self.request.user,
            actiune='modificare',
            model_modificat='Internare',
            object_id=internare.id,
            detalii=f"Internare modificata: {internare.pacient} - {internare.status}"
        )

    @action(detail=True, methods=['post'], url_path='externeaza')
    def externeaza(self, request, pk=None):
        internare = self.get_object()

        if internare.status == 'externata':
            return Response(
                {"error": "Aceasta internare este deja externata."},
                status=status.HTTP_400_BAD_REQUEST
            )

        internare.status = 'externata'
        internare.data_externare = timezone.now()
        internare.save()

        internare.pat.status = 'liber'
        internare.pat.save()

        IstoricModificari.objects.create(
            utilizator=request.user,
            actiune='externare',
            model_modificat='Internare',
            object_id=internare.id,
            detalii=f"Pacient externat: {internare.pacient} - {internare.sectie}"
        )

        return Response(
            {"mesaj": "Pacientul a fost externat cu succes."},
            status=status.HTTP_200_OK
        )

class IstoricModificariViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = IstoricModificari.objects.all()
    serializer_class = IstoricModificariSerializer
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ['model_modificat', 'actiune']
    ordering_fields = ['created_at']

    def get_permissions(self):
        return [IsRegistratura()]

class ExportPacientiCSV(APIView):
    permission_classes = [IsRegistratura]

    def get(self, request):
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="pacienti.csv"'

        writer = csv.writer(response)
        writer.writerow(['ID', 'CNP', 'Nume', 'Prenume', 'Data nasterii', 'Sex', 'Telefon', 'Email', 'Adresa'])

        pacienti = Pacient.objects.all()
        for pacient in pacienti:
            writer.writerow([
                pacient.id,
                f'="{pacient.CNP}"',
                pacient.nume,
                pacient.prenume,
                pacient.data_nasterii,
                pacient.get_sex_display(),
                f'="{pacient.telefon}"' if pacient.telefon else '',
                pacient.email,
                pacient.adresa,
            ])

        return response
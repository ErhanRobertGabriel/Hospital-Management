from rest_framework import viewsets
from rest_framework.filters import SearchFilter, OrderingFilter
from .models import Sectie, Pat
from .serializers import SectieSerializer, PatSerializer
from utilizatori.permissions import IsAdmin, IsRegistratura, IsMedical


class SectieViewSet(viewsets.ModelViewSet):
    queryset = Sectie.objects.all()
    serializer_class = SectieSerializer
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ['nume']
    ordering_fields = ['nume']

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            permission_classes = [IsMedical]
        else:
            permission_classes = [IsAdmin]
        return [permission() for permission in permission_classes]


class PatViewSet(viewsets.ModelViewSet):
    queryset = Pat.objects.all()
    serializer_class = PatSerializer
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ['numar']
    ordering_fields = ['numar', 'status']

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            permission_classes = [IsMedical]
        else:
            permission_classes = [IsAdmin]
        return [permission() for permission in permission_classes]
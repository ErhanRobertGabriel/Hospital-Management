from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Count
from django.utils import timezone
from datetime import timedelta
from .models import Internare
from resurse.models import Pat, Sectie


class OcuparePaturiView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        sectii = Sectie.objects.all()
        rezultat = []
        for sectie in sectii:
            total = Pat.objects.filter(sectie=sectie).count()
            ocupate = Pat.objects.filter(sectie=sectie, status='ocupat').count()
            rezultat.append({
                'sectie': sectie.nume,
                'total_paturi': total,
                'paturi_ocupate': ocupate,
                'paturi_libere': total - ocupate,
                'procent_ocupare': round((ocupate / total * 100), 1) if total > 0 else 0
            })
        return Response(rezultat)


class InternariPerioadaView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        zile = int(request.query_params.get('zile', 30))
        data_start = timezone.now() - timedelta(days=zile)

        internari = Internare.objects.filter(
            data_internare__gte=data_start
        ).count()

        externari = Internare.objects.filter(
            data_externare__gte=data_start,
            status='externata'
        ).count()

        active = Internare.objects.filter(status='activa').count()

        return Response({
            'perioada_zile': zile,
            'internari_noi': internari,
            'externari': externari,
            'internari_active': active,
        })
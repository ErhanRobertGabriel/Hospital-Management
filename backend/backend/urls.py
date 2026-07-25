from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from pacienti.views import PacientViewSet, InternareViewSet, IstoricModificariViewSet, ExportPacientiCSV
from resurse.views import SectieViewSet, PatViewSet
from pacienti.views_rapoarte import OcuparePaturiView, InternariPerioadaView
from utilizatori.views import UserViewSet, CustomTokenObtainPairView
from pacienti.views_triaj import TriajUrgenteView, CautareInteligentaView, RezumatMedicalView

router = DefaultRouter()
router.register(r'pacienti', PacientViewSet)
router.register(r'internari', InternareViewSet)
router.register(r'sectii', SectieViewSet)
router.register(r'paturi', PatViewSet)
router.register(r'istoric', IstoricModificariViewSet)
router.register(r'utilizatori', UserViewSet)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(router.urls)),
    path('api/token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/rapoarte/ocupare-paturi/', OcuparePaturiView.as_view(), name='ocupare_paturi'),
    path('api/rapoarte/internari-perioada/', InternariPerioadaView.as_view(), name='internari_perioada'),
    path('api/export/pacienti/', ExportPacientiCSV.as_view(), name='export_pacienti'),
    path('api/triaj/', TriajUrgenteView.as_view(), name='triaj_urgente'),
    path('api/cautare-inteligenta/', CautareInteligentaView.as_view(), name='cautare_inteligenta'),
    path('api/rezumat-medical/', RezumatMedicalView.as_view(), name='rezumat_medical'),
]
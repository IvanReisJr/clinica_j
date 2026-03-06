from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from accounts.views import ProfessionalViewSet
from patients.views import PatientViewSet
from appointments.views import AppointmentViewSet
from medical_records.views import MedicalRecordViewSet, PrescriptionViewSet
from pharmacy.views import MedicationViewSet, KardexViewSet

router = DefaultRouter()
router.register('professionals', ProfessionalViewSet, basename='professional')
router.register('patients', PatientViewSet, basename='patient')
router.register('appointments', AppointmentViewSet, basename='appointment')
router.register('medical-records', MedicalRecordViewSet, basename='medical-record')
router.register('prescriptions', PrescriptionViewSet, basename='prescription')
router.register('medications', MedicationViewSet, basename='medication')
router.register('kardex', KardexViewSet, basename='kardex')

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(router.urls)),
    path('api/auth/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]

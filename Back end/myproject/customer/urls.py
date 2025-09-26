from django.urls import path, include
from . import views
from rest_framework.routers import DefaultRouter
from django.conf.urls.static import static
from django.conf import settings
# from rest_framework_simplejwt.views import (
#     TokenObtainPairView,
#     TokenRefreshView,
# )

router=DefaultRouter()
router.register(r'nation-ID',views.ViewNationID)
router.register(r'passport',views.ViewPassport)
router.register(r'death-certificate',views.ViewDeathCertificate)
router.register(r'birth-certificate',views.ViewBirthCertificate)

# Admin routes
router.register(r'Admin-national',views.ViewAdminNationalID, basename="national-id")
router.register(r'Admin-passport',views.ViewAdminPassport, basename="pass")
router.register(r'Admin-death',views.ViewAdminDeath, basename="death")
router.register(r'Admin-birth',views.ViewAdminBirth, basename="birth")


urlpatterns=[
    path('',include(router.urls)),
    # path("token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    # path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
]
if settings.DEBUG:
    urlpatterns +=static(settings.MEDIA_URL,document_root=settings.MEDIA_ROOT)

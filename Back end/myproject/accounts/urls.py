from django.urls import path,include
from rest_framework.routers import DefaultRouter
from . import views
# from rest_framework_simplejwt.views import (
#     TokenObtainPairView,
#     TokenRefreshView
# )


router=DefaultRouter()
router.register(r'list-of/user',views.ViewUsers)
router.register(r'create/user',views.ViewCreateUser, basename='create-user')
router.register(r'login', views.LoginViewSet, basename='login')
router.register(r'employee',views.ViewCreateEmployee, basename='employee')

urlpatterns=[
    path('',include(router.urls)),
    # path("token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    # path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
]
from django.urls import path,include
from rest_framework.routers import DefaultRouter
from . import views


router=DefaultRouter()
router.register(r'branch',views.ViewBranch)
router.register(r'service',views.ViewService)
router.register(r'location',views.ViewLocation)

urlpatterns=[
    path('',include(router.urls))
]
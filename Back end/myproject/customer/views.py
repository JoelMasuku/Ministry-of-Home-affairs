from django.shortcuts import render
from rest_framework import viewsets,status
from .models import NationalID,Passport,DeathCertificate, BirthCertificate
from .serializers import SerialNationID,SerialDeathCertificate,SerialPassport,SerialBirthCertificate,SerialAdminBirthCertificate,SerialAdminDeathCertificate,SerialAdminNationID,SerialAdminPassport
from django.http import HttpResponse
from django.core.exceptions import ValidationError
from . import utils
from . import notifications
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny


class ViewNationID(viewsets.ModelViewSet):
    queryset=NationalID.objects.all()
    serializer_class=SerialNationID
    # permission_classes = [AllowAny] 

class ViewPassport(viewsets.ModelViewSet):
    queryset=Passport.objects.all()
    serializer_class=SerialPassport
    # permission_classes = [AllowAny] 

class ViewDeathCertificate(viewsets.ModelViewSet):
    queryset=DeathCertificate.objects.all()
    serializer_class=SerialDeathCertificate
    # permission_classes = [AllowAny] 


class ViewBirthCertificate(viewsets.ModelViewSet):
    queryset=BirthCertificate.objects.all()
    serializer_class=SerialBirthCertificate
    # permission_classes = [AllowAny] 






class ViewAdminNationalID(viewsets.ModelViewSet):
    queryset=NationalID.objects.all()
    serializer_class=SerialAdminNationID
    # permission_classes = [AllowAny]

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        new_status = request.data.get("status")
        utils.status_update(instance, new_status)
        return super().update(request, *args, **kwargs)


    
class ViewAdminPassport(viewsets.ModelViewSet):
    queryset=Passport.objects.all()
    serializer_class=SerialAdminPassport
    # permission_classes = [AllowAny]

    def update(self, request, *args, **kwargs):
        instance=self.get_object()
        new_status=request.data.get("status")
        utils.status_update(instance, new_status)
        
    


class ViewAdminDeath(viewsets.ModelViewSet):
    queryset=DeathCertificate.objects.all()
    serializer_class=SerialAdminDeathCertificate
    # permission_classes = [AllowAny]

    def update(self, request, *args, **kwargs):
        instance=self.get_object()
        new_status=request.data.get("status")
        utils.status_update(instance, new_status)
  

class ViewAdminBirth(viewsets.ModelViewSet):
    queryset=BirthCertificate.objects.all()
    serializer_class=SerialAdminBirthCertificate
    # permission_classes = [AllowAny]

    def update(self, request, *args, **kwargs):
        instance=self.get_object()
        new_status=request.data.get("status")
        utils.status_update(instance, new_status)
        
    

# Create your views here.

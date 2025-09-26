from django.shortcuts import render
from rest_framework import viewsets
from .models import Branch, Service, Location
from .serializers import SerialBranch, SerialService, SerialLocation

class ViewBranch(viewsets.ModelViewSet):
    queryset=Branch.objects.all()
    serializer_class=SerialBranch


class ViewService(viewsets.ModelViewSet):
    queryset=Service.objects.all()
    serializer_class=SerialService


class ViewLocation(viewsets.ModelViewSet):
    queryset=Location.objects.all()
    serializer_class=SerialLocation
# Create your views here.

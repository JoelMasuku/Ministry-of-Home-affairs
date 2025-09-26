from rest_framework import serializers
from .models import Branch, Service,Location

class SerialBranch(serializers.ModelSerializer):
    class Meta:
        model=Branch
        fields='__all__'


class SerialService(serializers.ModelSerializer):
    class Meta:
        model=Service
        fields='__all__'

class SerialLocation(serializers.ModelSerializer):
    branch_name = serializers.CharField(source="branch.name", read_only=True)
    service_name = serializers.CharField(source="service.name", read_only=True)

    class Meta:
        model = Location
        fields = ['id', 'branch', 'service', 'branch_name', 'service_name']
from django.shortcuts import render
from .models import User
from rest_framework import viewsets,status
from django.contrib.auth import get_user_model
from .serializers import SerialCreateUser, SerialUser, SerialLoginUser, EmployeeSerial
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated



user=get_user_model()

class ViewUsers(viewsets.ModelViewSet):
    queryset=User.objects.all()
    serializer_class=SerialUser

    # permission_classes = []  # <-- Allow unauthenticated access

class ViewCreateUser(viewsets.ModelViewSet):
    queryset=User.objects.all()
    serializer_class=SerialCreateUser
    # permission_classes = []  # <-- Allow unauthenticated access

class ViewCreateEmployee(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = EmployeeSerial
    # permission_classes = []  # <-- Allow unauthenticated access




class LoginViewSet(viewsets.ViewSet):
    """
    A simple ViewSet for user login.
    """
    serializer_class = SerialLoginUser
    # permission_classes = []

    def create(self, request, *args, **kwargs):
        serializer = SerialLoginUser(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            # You can add token generation here if using JWT or similar
            return Response({
                "message": "Login successful",
                "user_id": user.id,
                "email": user.email,
                "role": user.role
            }, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# Create your views here.

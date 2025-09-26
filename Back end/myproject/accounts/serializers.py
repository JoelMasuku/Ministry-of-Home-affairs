from rest_framework import serializers
from .models import User
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth import get_user_model

user=get_user_model()


class SerialUser(serializers.ModelSerializer):
    class Meta: 
        model=User
        fields=['email','role','branch','password','is_superuser','is_staff']
        read_only_fields=['is_superuser','is_staff']

    def validate(self, attrs):
        role=attrs.get("role",getattr(self.instance,"role",None))
        branch=attrs.get("branch",getattr(self.instance,"branch",None))
        if role=="Customer service" and not branch:
            raise serializers.ValidationError({"branch":"Customer service user must have a branch"})
        if role in ["Admin","Customer"] and branch is not None:
            raise serializers.ValidationError({"branch":f"{role} users cannot be assigned to a branch"})
        return super().validate(attrs)
    
    

class SerialCreateUser(serializers.ModelSerializer):
    password=serializers.CharField(write_only=True,validators=[validate_password])
    second_password=serializers.CharField(write_only=True)

    class Meta:
        model=User
        fields=['email','password','second_password','id']
        
        

    def passwordValidation(self, attr):
        if attr['password'] != attr['second_password']:
            raise serializers.ValidationError('Passwords should match')
        return attr
    
    def create(self,validated_data):
        validated_data.pop("second_password")
        validated_data["role"]="customer"
        user=User.objects.create_user(**validated_data)
        return user



class EmployeeSerial(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    second_password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['email', 'branch', 'password', 'second_password','id']

    def validate(self, attrs):
        if attrs.get('password') != attrs.get('second_password'):
            raise serializers.ValidationError({'second_password': 'Passwords should match'})
        return attrs

    def create(self, validated_data):
        validated_data.pop('second_password')
        # You may want to set a default role for employees, e.g., "Customer service"
        validated_data['role'] = "Customer service"
        user = User.objects.create_user(**validated_data)
        return user




ser = SerialUser
# Allow both "customer" and "Customer service" roles to login
class SerialLoginUser(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')

        if email and password:
            try:
                user = User.objects.get(email=email)
            except User.DoesNotExist:
                raise serializers.ValidationError({'email': 'User with this email does not exist.'})

            if not user.check_password(password):
                raise serializers.ValidationError({'password': 'Incorrect password.'})

            if not user.is_active:
                raise serializers.ValidationError({'email': 'User account is disabled.'})

            # Only allow login for users with role "customer" or "Customer service"
            if user.role not in ["customer", "Customer service"]:
                raise serializers.ValidationError({'email': 'You are not allowed to login with this account.'})

            attrs['user'] = user
            return attrs
        else:
            raise serializers.ValidationError('Must include "email" and "password".')




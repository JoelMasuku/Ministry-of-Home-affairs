from django.db import models
from django.contrib.auth.models import BaseUserManager, AbstractBaseUser, PermissionsMixin
import uuid
from branches.models import Branch
from django.core.exceptions import ValidationError
import math, random


class UserManager(BaseUserManager):
    def create_user(self,email,password=None, **extra_fields):
        if not email:
            raise ValueError("Your user Email is required")
        email=self.normalize_email(email)
        user=self.model(email=email,**extra_fields)
        user.set_password(password)
        user.save(using=self.db)
        return user

    def create_superuser(self,email,password=None, **extra_fields):
        extra_fields.setdefault('is_superuser',True)
        extra_fields.setdefault('is_staff',True)
        extra_fields.setdefault('is_active',True)
        extra_fields.setdefault('role','Admin')
        return self.create_user(email,password, **extra_fields)




class User(AbstractBaseUser,PermissionsMixin):
    role_choice=[
        ('Admin','Admin'),
        ('Customer','Customer'),
        ('Customer service','Customer service')
    ]
    id=models.UUIDField(primary_key=True,editable=False,default=uuid.uuid4)
    email=models.EmailField(unique=True)
    role=models.CharField(max_length=20,choices=role_choice)
    branch=models.ForeignKey(Branch,on_delete=models.CASCADE,null=True,blank=True)

    USERNAME_FIELD='email'
    REQUIRED_FIELDS=['password'] 

    objects=UserManager()
    
    is_superuser=models.BooleanField(default=True)
    is_staff=models.BooleanField(default=False)
    is_active=models.BooleanField(default=True)

    def __str__(self):
        return f"{self.email} :{self.role}"
    
    def clean(self):
        super().clean()
        if self.role=="Customer service" and not self.branch:
            raise ValidationError("Customer service user must have a branch")
        if self.role in ["Admin","Customer"] and self.branch:
            raise ValidationError({"branch":f"{self.role} users cannot be assigned to a branch"})
   
    
# Create your models here.

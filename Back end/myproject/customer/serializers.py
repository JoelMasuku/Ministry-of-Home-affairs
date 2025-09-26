from rest_framework import serializers
from .models import NationalID, Passport, DeathCertificate, BirthCertificate
from . import notifications



class SerialNationID(serializers.ModelSerializer):
    class Meta:
        model=NationalID
        fields='__all__'
        read_only_fields=["status","qr_code"]
    
        

class SerialPassport(serializers.ModelSerializer):
    class Meta:
        model=Passport
        fields='__all__'
        read_only_fields=["status","qr_code"]
        

class SerialDeathCertificate(serializers.ModelSerializer):
    class Meta:
        model=DeathCertificate
        fields='__all__'
        # exclude=["status","qr_code"]
        read_only_fields=["status","qr_code"]

class SerialBirthCertificate(serializers.ModelSerializer):
    class Meta:
        model=BirthCertificate
        fields='__all__'
        read_only_fields=["status","qr_code"]






class SerialAdminNationID(serializers.ModelSerializer):
    class Meta:
        model=NationalID
        fields=["status"]
    
                

class SerialAdminPassport(serializers.ModelSerializer):
    class Meta:
        model=Passport
        fields=["status"]

class SerialAdminDeathCertificate(serializers.ModelSerializer):
    class Meta:
        model=DeathCertificate
        read_only_fields=["death_id_number","date_of_birth","second_name","first_name","sex","marital_status","age","couse_of_death","occupation","place_of_death","wife_or_husband_name","birth_place","date_of_death","resting_place","phone_number","email","file_attachment","collection_branch"]
        fields=["status"] 

class SerialAdminBirthCertificate(serializers.ModelSerializer):
    class Meta:
        model=BirthCertificate
        fields=["status"]




        










        




   
from django.db import models
from branches.models import Location
from . import utils
from . import qrcodes
import uuid
import qrcode
from io import BytesIO
from django.core.files import File
from accounts.models import User


class NationalID(models.Model):
    
    id=models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    second_name=models.CharField(max_length=20)
    first_name= models.CharField(max_length=20)
    id_number=models.CharField(max_length=20,unique=True)
    date_of_birth=models.DateField(validators=[utils.validate_age])
    Village_of_origin=models.CharField(max_length=50,blank=True,null=True)
    birth_place=models.CharField(max_length=20)
    date_issued=models.DateField(auto_now_add=True)
    gender=models.CharField(max_length=10,choices=utils.set_gender(),default='female')
    nationality=models.CharField(max_length=20)
    home_address=models.CharField(max_length=50)
    phone_number=models.PositiveIntegerField(validators=[utils.validate_phone_number])
    email=models.EmailField(default="google@gmail.com")
    reference_number=models.CharField(max_length=10,unique=True,editable=False)
    collection_branch=models.ForeignKey(Location,on_delete=models.CASCADE,limit_choices_to=utils.filter_by_service("ID"))
    file_attachment=models.FileField(upload_to='avatars/')
    image=models.ImageField(upload_to='image/')
    status=models.CharField(max_length=20,choices=utils.status_c ,default="Submitted")
    qr_code=models.ImageField(upload_to="qrcodes/", blank=True, null=True)
    # should insert image 
    def save(self, *args,**kwargs):
        self.reference_number=utils.generate_ref_number(self.first_name)

        qr_content=f"Sirname: {self.second_name} \n Name: {self.first_name} \n Branch Collection: {self.collection_branch.branch.name} \n Address: {self.collection_branch.branch.address} \n Reference-number: {self.reference_number} "
        qr_filename=f'qr_{self.id}.png'
        self.qr_code.save(qr_filename,qrcodes.generate_qr_code(qr_content,qr_filename), save=False)
        return super().save( *args,**kwargs)
    
    def __str__(self):
        return f"{self.first_name}: {self.second_name} :{self.collection_branch}"




class Passport(models.Model):
    id=models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    passport_number=models.CharField(max_length=10,unique=True, editable=False) # it should be auto generate / first check if it does not match with birth, can be given by admin
    second_name=models.CharField(max_length=20)
    first_name= models.CharField(max_length=20)
    nationality=models.CharField(max_length=30)
    national_ID=models.CharField(max_length=20, unique=True) 
    sex=models.CharField(max_length=10,choices=utils.set_gender(),default='female')
    birth_place=models.CharField(max_length=20)
    date_of_birth=models.DateField() 
    date_issued=models.DateField(auto_now_add=True)
    expiring_date=models.DateField(default=utils.passport_expiring_date,blank=True,editable=False) # must be + 10 years duration
    authority=models.CharField(max_length=20)
    profession=models.CharField(max_length=20,blank=True,null=True)
    phone_number=models.PositiveIntegerField(validators=[utils.validate_phone_number])
    email=models.EmailField(default="google@gmail.com")
    reference_number=models.CharField(max_length=10,unique=True,editable=False)
    file_attachment=models.FileField(upload_to='avatars/')
    image=models.ImageField(upload_to='image/')
    collection_branch=models.ForeignKey(Location,on_delete=models.CASCADE,limit_choices_to=utils.filter_by_service_passport())
    qr_code=models.ImageField(upload_to="qrcodes/", blank=True, null=True)
    status=models.CharField(max_length=20,choices=utils.status_c ,default="Submitted")
    def save(self, *args,**kwargs):
        self.reference_number=utils.generate_ref_number(self.first_name)
        self.passport_number=utils.generate_passport_number()

        qr_content=f"Sirname: {self.second_name} \n Name: {self.first_name} \n Branch Collection: {self.collection_branch.branch.name} \n Address: {self.collection_branch.branch.address} \n Reference-number: {self.reference_number} "
        qr_filename=f'qr_{self.id}.png'
        self.qr_code.save(qr_filename,qrcodes.generate_qr_code(qr_content,qr_filename), save=False)
        return super().save( *args,**kwargs)
    # should insert image, birth or ID
    # left with image 
    def __str__(self):
        return f"{self.first_name}: {self.second_name} :{self.collection_branch}"



class DeathCertificate(models.Model):
    id=models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    death_id_number=models.CharField(max_length=10, unique=True,editable=False) #this can be given by the admin
    second_name=models.CharField(max_length=20)
    first_name= models.CharField(max_length=20)
    date_of_birth=models.DateField(null=True, blank=True)
    sex=models.CharField(max_length=10,choices=utils.set_gender(),default='female')
    marital_status=models.CharField(max_length=10,choices=utils.marital_status)
    age=models.PositiveIntegerField()
    couse_of_death=models.CharField(max_length=100)
    occupation=models.CharField(max_length=20,blank=True,null=True)
    place_of_death=models.CharField(max_length=40)
    wife_or_husband_name=models.CharField(max_length=40,blank=True,null=True)
    birth_place=models.CharField(max_length=20)
    date_of_death=models.DateField()
    resting_place=models.CharField(max_length=20)
    phone_number=models.PositiveIntegerField(validators=[utils.validate_phone_number])
    email=models.EmailField(default="google@gmail.com")
    reference_number=models.CharField(max_length=10,unique=True,editable=False)
    file_attachment=models.FileField(upload_to='avatars/')
    collection_branch=models.ForeignKey(Location,on_delete=models.CASCADE,limit_choices_to=utils.filter_by_service("Death Certificate"))
    qr_code=models.ImageField(upload_to="qrcodes/", blank=True, null=True)
    status=models.CharField(max_length=20,choices=utils.status_c ,default="Submitted")
    # should insert birth, ID
    def save(self, *args,**kwargs):
        self.reference_number=utils.generate_ref_number(self.first_name)
        self.death_id_number=utils.generate_death_id(self.first_name)

        qr_content=f"Sirname: {self.second_name} \n Name: {self.first_name} \n Branch Collection: {self.collection_branch.branch.name} \n Address: {self.collection_branch.branch.address} \n Reference-number: {self.reference_number} "
        qr_filename=f'qr_{self.id}.png'
        self.qr_code.save(qr_filename,qrcodes.generate_qr_code(qr_content,qr_filename), save=False)
        return super().save( *args,**kwargs)
    
    def __str__(self):
        return f"{self.first_name}: {self.second_name} :{self.collection_branch}"




class BirthCertificate(models.Model):
    # Child information
    id=models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    national_id=models.CharField(max_length=20,editable=False, unique=True)
    first_name= models.CharField(max_length=20)
    second_name=models.CharField(max_length=20) 
    birth_place=models.CharField(max_length=40)
    date_of_birth=models.DateField()
    sex=models.CharField(max_length=10,choices=utils.set_gender(),default='female')

    # father
    father_first_name= models.CharField(max_length=20)
    father_second_name=models.CharField(max_length=20)
    father_birth_place=models.CharField(max_length=20)
    father_national_id=models.CharField(max_length=20, unique=True)

    # mother
    mother_first_name= models.CharField(max_length=20)
    mother_second_name=models.CharField(max_length=20)
    mother_birth_place=models.CharField(max_length=20)
    mother_national_id=models.CharField(max_length=20, unique=True)

    qualification=models.CharField(max_length=10) #mother /father
    home_address=models.CharField(max_length=50)
    date_registered=models.DateField(auto_now_add=True)
    # contact details
    phone_number=models.PositiveIntegerField(validators=[utils.validate_phone_number])
    email=models.EmailField(default="google@gmail.com")
    file_attachment=models.FileField(upload_to='avatars/')
    reference_number=models.CharField(max_length=10,unique=True,editable=False)
    collection_branch=models.ForeignKey(Location,on_delete=models.CASCADE,limit_choices_to=utils.filter_by_service("Birth Certificate"))
    qr_code=models.ImageField(upload_to="qrcodes/", blank=True, null=True)
    status=models.CharField(max_length=20,choices=utils.status_c ,default="Submitted")
    # should insert for both parents birth
    def save(self, *args,**kwargs):
        self.reference_number=utils.generate_ref_number(self.first_name)
        self.national_id=utils.generate_national_id(self.first_name)

        qr_content=f"Sirname: {self.second_name} \n Name: {self.first_name} \n Branch Collection: {self.collection_branch.branch.name} \n Address: {self.collection_branch.branch.address} \n Reference-number: {self.reference_number} "
        qr_filename=f'qr_{self.id}.png'
        self.qr_code.save(qr_filename,qrcodes.generate_qr_code(qr_content,qr_filename), save=False)
        return super().save( *args,**kwargs)
    def __str__(self):
        return f"{self.first_name}: {self.second_name} :{self.collection_branch}"




# Create your models here.




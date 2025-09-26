from django.contrib import admin
from .models import NationalID,Passport,DeathCertificate,BirthCertificate

admin.site.register(NationalID)
admin.site.register(Passport)
admin.site.register(DeathCertificate)
admin.site.register(BirthCertificate)


# Register your models here.

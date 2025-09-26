from django.db import models



class Branch(models.Model):
    branch_code=models.CharField(max_length=5,unique=True,primary_key=True)
    name=models.CharField(max_length=30, unique=True)
    address=models.CharField(max_length=50)
    def __str__(self):
        return f"{self.branch_code} : {self.name}"
    

class Service(models.Model):
    name=models.CharField(max_length=20,primary_key=True,unique=True)
    duration=models.CharField(max_length=6)
    price=models.DecimalField(max_digits=10,decimal_places=2)
    def __str__(self):
        return f"{self.name} "
    

class Location(models.Model):
    branch=models.ForeignKey(Branch,on_delete=models.CASCADE)
    service=models.ForeignKey(Service,on_delete=models.CASCADE)

    # this enforces the check at the DB level/ this enables not to have many same services on same branch
    class Meta:
        unique_together=('branch','service')

    def __str__(self):
        return f"{self.branch}:{self.service}"
# Create your models here.

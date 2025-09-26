from branches.models import Location
from django.core.exceptions import ValidationError
import datetime
from django.db.models import Q
from datetime import date
import math,random
from accounts.models import User

def customer_id():
     id=User.id
     return id
 
def set_gender():
    gender_choice=[
        ('male','male'),
        ('female','female')
        ]
    return gender_choice


def marital_status():
    status_choice=[
        ('Single','Single'),
        ('Divorced','Divorced'),
        ('Married','Married'),
        ('Widowed','Widowed')
        ]
    return status_choice


 # the function is for checking if phonenumber is equal too 10 digits
def validate_phone_number(value):
    phone=str(value)
    if len(phone) !=9:
        raise ValidationError("Phone number should not the short or longer than 10 digits")
    
# check if the customer is above 16 years to get a national ID

def validate_age(value):
    today=date.today()
    age=today.year-value.year-((today.month,today.day)<(value.month,value.day))          
    if age<16:
        raise ValidationError("You must be at least 16 years, to get a national ID")
    
# returning only lists of branches that provide national ID or Birth certificate or death certificate services
def filter_by_service(value):
    return Q(service=value)



# returning only lists of branches that provide Passport and Fast-Passport services
ALLOWED_SERVICE_NAMES=("Passport","Fast-Passport")
def filter_by_service_passport():
        return Q(service__name__in =ALLOWED_SERVICE_NAMES)


# auto adding 10 years to the passport expiring date
def passport_expiring_date():
    today=datetime.datetime.today()
    year_expire=today.year+10
    my_expiring_date=datetime.date(year_expire,today.month,today.day)
    
    return my_expiring_date
    



def status_c():
     status_choice=[
        ("Under review","Under review"),
        ("Approved","Approved"),
        ("Ready for collection","Ready for collection"),
        ("Collected","Collected"),
        ("Rejected","Rejected")
    ]
     return status_choice

def status_update(current_status,new_status):
    transitions={
        "Submitted":[
            ("Under review","Under review"),
            ("Rejected","Rejected")
        ],
        "Under review":[
            ("Approved","Approved"),
            ("Rejected","Rejected")
        ],"Approved":[
            ("Ready for collection","Ready for collection"),
            ("Rejected","Rejected")
        ],"Ready for collection":[
            ("Collected","Collected"),
            ("Rejected","Rejected")
        ], "Collected":[],
        "Rejected":[]
    }
   
    allowed=transitions.get(current_status.status,[])
    if new_status not in [choice[0] for choice in allowed]:
            raise PermissionError({"error":f"Invalid status transation from {current_status.status} to {new_status}"})
    current_status.status=new_status
    current_status.save()
 
    # return current_status





def Review_update():
    return "Under review"




def generate_ref_number(first_name):
    ref_number=first_name[:2]+'-'
    for i in range(10):
          ref_number=ref_number+random.choice('1234567890ABCDEFGHIJKMNOPQRSTUVWXYZ'*8)
    return ref_number.upper()


def generate_national_id(first_name):
    national_id="0"+first_name[:1]+'-'
    for i in range(8):
          national_id=national_id+random.choice('1234567890'*8)
    return national_id.upper()

def generate_death_id(first_name):
    death_id=first_name[:2]+'-'
    for i in range(10):
          death_id=death_id+random.choice('1234567890'*8)
    return death_id.upper()

def generate_passport_number():
    passport_number=random.choice('ABCDEFGHIJKLMNOPQRSTUVWXYZ'*2)
    random_letters=passport_number+passport_number+'-'
    for i in range(8):
          random_letters=random_letters+random.choice("1234567890"*7)
    return random_letters
# returning only lists of branches that provide national ID services

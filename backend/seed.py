import os, sys, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'student_management.settings')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
django.setup()
from students.models import Student
SAMPLE = [
    ("Aisha",  "Patel",   "aisha.patel@edu.com"),
    ("Marcus", "Rivera",  "marcus.rivera@edu.com"),
    ("Yuki",   "Tanaka",  "yuki.tanaka@edu.com"),
    ("Leila",  "Hassan",  "leila.hassan@edu.com"),
    ("Connor", "Walsh",   "connor.walsh@edu.com"),
    ("Sofia",  "Mendez",  "sofia.mendez@edu.com"),
]
for fn, ln, em in SAMPLE:
    Student.objects.get_or_create(email=em, defaults={"first_name":fn,"last_name":ln})
print(f"Done! Total students: {Student.objects.count()}")

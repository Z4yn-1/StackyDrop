from django.db import models
from django.contrib.auth.models import AbstractUser

class Accounts(AbstractUser):
    phone = models.CharField(max_length=15, null=True, blank=True)
    place = models.CharField(max_length=100, null=True, blank=True)
    
    def __str__(self):
        return self.username
    
    
# For inquiry request call

class ContactRequest(models.Model):
    STATUS_CHOICES = [
    ('Pending', 'Pending'),
    ('Called', 'Called'),
    ('Completed', 'Completed'),
]
    name = models.CharField(max_length=100)
    phone = models.CharField(max_length=20)
    message = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Pending')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Request from {self.name} ({self.phone})"
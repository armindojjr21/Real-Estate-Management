from django.contrib.auth.models import AbstractUser
from django.db import models

# Create your models here.
class User(AbstractUser):
    class Role(models.TextChoices):
        ADMIN = "ADMIN", "Administrator"
        MANAGER = "MANAGER", "Manager"
        TENANT = "TENANT", "Tenant"

    role = models.CharField(max_length=32, default=Role.TENANT, choices=Role.choices)

    @property
    def is_manager(self):
        return self.role == self.Role.MANAGER or self.role == self.Role.ADMIN
    
    @property
    def is_admin(self):
        return self.role == self.Role.ADMIN

    @property
    def is_tenant(self):
        return self.role == self.Role.TENANT

    def __str__(self):
        return f'{self.username} ({self.get_role_display()})'
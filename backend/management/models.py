from django.db import models
from django.utils import timezone
from project5.settings import AUTH_USER_MODEL

# Create your models here.

class Property(models.Model):
    name = models.CharField(max_length=128) 
    address = models.TextField(max_length=256)
    administrator = models.ForeignKey(AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="properties")
    managers = models.ManyToManyField(AUTH_USER_MODEL, related_name="managed_properties", blank=True)

    def __str__(self):
        return self.name

class Unit(models.Model):
    unit_number = models.CharField(max_length=64)
    base_rent = models.DecimalField(max_digits=12, decimal_places=2)
    is_occupied = models.BooleanField(default=False)
    property = models.ForeignKey("Property", on_delete=models.CASCADE, related_name="units")

    STATE_CHOICES = [
        ('AVLB', 'Disponível'),
        ('MAINT', 'Under Maintenance'),
        ('UNVLB', 'Unavailble'),
    ]

    state = models.CharField(max_length=32, choices=STATE_CHOICES, default='AVLB')
    
    def has_active_lease(self):
        return self.leases.filter(is_active=True).exists()
    
    def can_be_deleted(self):
        return not self.leases.filter(is_active=True).exists()

    def __str__(self):
        return f'{self.property.name} - {self.unit_number}'

class Lease(models.Model): 
    monthly_rent = models.DecimalField(max_digits=12, decimal_places=2)
    unit = models.ForeignKey("Unit", on_delete=models.PROTECT, related_name="leases")
    tenant = models.ForeignKey(AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="clients")
    start_date = models.DateField(auto_now_add=True)
    end_date = models.DateField(blank=True, null=True)
    is_active = models.BooleanField(default=True)


    def is_valid(self):
        return self.end_date > self.start_date and self.is_active

    def __str__(self):
        return f'Contract: {self.tenant.username} in {self.unit.unit_number}'

class Payment(models.Model):
    lease = models.ForeignKey(Lease, on_delete=models.CASCADE, related_name="payments")
    amount_paid = models.DecimalField(max_digits=12, decimal_places=2)
    date_paid = models.DateField(auto_now_add=True)
    month_referenced = models.DateField() # Para saber se é a renda de Janeiro, Fevereiro, etc.
    proof_file = models.FileField(upload_to='receipts/', blank=True, null=True) # Screenshot do M-Pesa
    is_confirmed = models.BooleanField(default=False) # O senhorio precisa confirmar o valor

    STATUS_CHOICES = [
        ('PENDING', 'Pendent'),
        ('PAID', 'Confirmed'),
        ('REJECTED', 'Rejected'),
    ]
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default='PENDING')

    def __str__(self):
        return f'Pagamento {self.lease.tenant.username} - {self.month_referenced.strftime("%B %Y")}'
    
    def serialize(self):
        return {
            "id": self.id,
            "amount_paid": self.amount_paid,
            "month_referenced": self.month_referenced,
            "status": self.status,
            "date_paid": self.date_paid.strftime("%b %d %Y, %I:%M %p")
        }
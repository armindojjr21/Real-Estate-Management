from django.contrib import admin
from .models import Payment, Lease, Property, Unit

# Register your models here.
admin.site.register(Payment)

@admin.register(Property)
class PropertyAdmin(admin.ModelAdmin):
    list_display = ("name", "address", "administrator", "manager_count")
    list_filter = ("administrator",)

    def manager_count(self, obj):
        return obj.managers.count()
    manager_count.short_description = "Managers"

@admin.register(Unit)
class UnitAdmin(admin.ModelAdmin):
    list_display = ("unit_number", "is_occupied", "property", "state")
    list_filter = ("is_occupied", "state")

@admin.register(Lease)
class LeaseAdmin(admin.ModelAdmin):
    list_display = ("monthly_rent", "start_date", "end_date", "is_active")
    list_filter = ("is_active",)
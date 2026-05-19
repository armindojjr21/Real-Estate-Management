from rest_framework import serializers
from .models import Property, Unit, Lease, Payment
from django.utils import timezone
from datetime import date
from dateutil.relativedelta import relativedelta

class PropertySerializer(serializers.ModelSerializer):
    administrator_username = serializers.CharField(source='administrator.username', read_only=True)
    units_count = serializers.SerializerMethodField()

    class Meta:
        model = Property
        fields = ['id', 'name', 'address', 'administrator', 'administrator_username', 'units_count', 'managers']

    def get_units_count(self, obj):
        return obj.units.count()

class LeaseSerializer(serializers.ModelSerializer):
    # Campo calculado para o Dashboard (Atraso)
    days_overdue = serializers.SerializerMethodField()
    is_overdue = serializers.SerializerMethodField()
    months_period = serializers.IntegerField(write_only=True)
    unit_info = serializers.CharField(source='unit.unit_number', read_only=True)


    class Meta:
        model = Lease
        fields = ['id', 'monthly_rent', 'tenant', 'unit_info', 'start_date', 
                  'end_date', 'is_active', 'is_overdue', 'months_period', 'days_overdue']
        extra_kwargs = {'end_date': {'read_only': True}}

    def get_days_overdue(self, obj):
        # Lógica Python pura: Data de hoje menos data de vencimento
        
        if obj.end_date < date.today():
            return (date.today() - obj.end_date).days
        return 0
    
    def get_is_overdue(self, obj):
        return obj.end_date < date.today() and obj.is_active
    
    def create(self, validated_data):
        # 1. Extraímos o número de meses e removemos dos dados de criação do modelo
        months = validated_data.pop('months_period')
        
        # 2. Fazemos a lógica que tinhas na View anterior
        calculated_end_date = timezone.now().date() + relativedelta(months=months)
        
        # 3. Criamos a instância do Lease com a data calculada
        lease = Lease.objects.create(end_date=calculated_end_date, **validated_data)
        return lease

class UnitSerializer(serializers.ModelSerializer):
    # Nesting: Trazemos os dados da Property e do Lease ativo
    property_info = PropertySerializer(source='property', read_only=True)
    active_lease = serializers.SerializerMethodField()
    state_display = serializers.CharField(source='get_state_display', read_only=True)

    class Meta:
        model = Unit
        fields = ['id', 'unit_number', 'is_occupied', 'base_rent', 'state', 'state_display', 'property_info', 'active_lease']

    def get_active_lease(self, obj):
        # Busca o contrato ativo para esta unidade
        lease = obj.leases.filter(is_active=True).first()
        if lease:
            return LeaseSerializer(lease).data
        return None
    
class PaymentSerializer(serializers.ModelSerializer):
    # Mostra o número da unidade diretamente no pagamento para facilitar o Manager
    unit_info = serializers.CharField(source='lease.unit.unit_number', read_only=True)
    
    class Meta:
        model = Payment
        fields = ['id', 'amount', 'date_paid', 'status', 'unit_info']
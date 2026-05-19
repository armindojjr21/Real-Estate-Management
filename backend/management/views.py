from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from .serializers import PropertySerializer, PaymentSerializer, LeaseSerializer, UnitSerializer 
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from django.utils import timezone
from django.shortcuts import get_object_or_404

from django.http import JsonResponse
from .models import Payment, Lease, Property, Unit
from users.models import User 


# Create your views here.

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def index_api(request):
    user = request.user

    if user.is_admin:
        properties = user.properties.all()
        # Note como usamos o 'lease__unit__property__administrator' que você já tinha!
        payments = Payment.objects.filter(status='PAID', lease__unit__property__administrator=user)
        leases = Lease.objects.filter(unit__property__administrator=user, is_active=True)
        units = Unit.objects.filter(property__administrator=user)
        return Response({
            "user_role": "manager",
            "properties": PropertySerializer(properties, many=True).data,
            "confirmed_payments": PaymentSerializer(payments, many=True).data,
            "leases": LeaseSerializer(leases, many=True).data,
            "units": UnitSerializer(units, many=True).data
        })

    elif user.is_tenant:
        payments = Payment.objects.filter(lease__tenant=user, lease__is_active=True)
        
        return Response({
            "user_role": "tenant",
            "tenant_name": user.username,
            "payments": PaymentSerializer(payments, many=True).data
        })
    


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_property_api(request):
    # 1. Security Check (Substitui o if request.user.is_manager)
    if not request.user.is_admin:
        return Response({"error": "Only admins can create properties."}, 
                        status=status.HTTP_403_FORBIDDEN)

    # 2. Validation & Creation (O Serializer substitui o json.loads e o .get)
    serializer = PropertySerializer(data=request.data)
    
    if serializer.is_valid():
        # O save() chama o create() internamente usando o manager logado
        serializer.save(manager=request.user)
        return Response({
            "message": "Property created successfully.",
            "property": serializer.data
        }, status=status.HTTP_201_CREATED)
    
    # 3. Error Handling automático (Se faltar o name ou address)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST', 'GET'])
@permission_classes([IsAuthenticated])
def property_api(request, property_id):

    if not request.user.is_manager:
        return Response({"error": "This user is not authorized to access this view."}, 
                        status=status.HTTP_403_FORBIDDEN)
    
    try:
        property = Property.objects.get(manager=request.user, pk=property_id)
    except Property.DoesNotExist:
        return Response({"error": "Property not found."}, status=status.HTTP_404_NOT_FOUND)  
    
    
    if request.method == 'POST':
        serializer = UnitSerializer(data=request.data)
        
        if serializer.is_valid():
            unit_number = serializer.validated_data["unit_number"]

            if property.units.filter(unit_number=unit_number).exists():
                return Response({"error": "Unit number already exists in this property."}, 
                                status=status.HTTP_400_BAD_REQUEST) 
              
            serializer.save(property=property)

            return Response({
                "message": "Unit created successfully.",
                "unit": serializer.data,
                "property": PropertySerializer(property).data
            }, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    if request.method == "GET":
        units = property.units.all()
        return Response({
            "units": UnitSerializer(units, many=True).data,
            "property": PropertySerializer (property).data
        })



@api_view(['POST', 'DELETE', 'PUT'])
@permission_classes([IsAuthenticated])
def unit_api(request, unit_id):
     
    try:
        unit = Unit.objects.get(prooperty__manager=request.user, pk=unit_id)
    except Unit.DoesNotExist:
        return Response({"error": "Unit not found in property."}, status=status.HTTP_404_NOT_FOUND)     

    if not request.user.is_manager:
        return Response({"error": "Not authorized"}, status=status.HTTP_403_FORBIDDEN)   
    
    if request.method == "POST":
        serializer = LeaseSerializer(data=request.data) 

        if serializer.is_valid():
            if unit.has_active_lease() or unit.is_occupied:
                return Response({"error": "Unit is already occupied or has an active lease."}, 
                                status=status.HTTP_400_BAD_REQUEST)
            
            unit.is_occupied =True
            unit.state = 'UNVLB'
            unit.save()
            serializer.save(unit=unit)

            return Response({
                "message": "Contract created successfully.",
                "lease": serializer.data,
                "unit": UnitSerializer(unit).data
            }, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == "DELETE":
        if not unit.can_be_deleted():
            return Response({"error": "Cannot delete unit with an active lease. Please terminate the lease first."}, 
                            status=status.HTTP_400_BAD_REQUEST)    
        unit.delete()
        return Response({"message": "Unit deleted successfully."}, status=status.HTTP_200_OK)
    
    elif request.method == "PUT":
        
        if unit.has_active_lease():
            # Permitimos mudar o número da unidade, mas não o estado (Manutenção/Disponível)
            if 'state' in request.data:
                return Response({"error": "Cannot change state while a lease is active."}, 
                                status=status.HTTP_403_FORBIDDEN)

        
        serializer = UnitSerializer(unit, data=request.data, partial=True)

        if serializer.is_valid():
            # Lógica Automática: Se o estado mudar para Manutenção, garantimos que não está ocupada
            new_state = serializer.validated_data.get('state')
            if new_state == 'MAINT':
                unit.is_occupied = False
            
            serializer.save()
            return Response({
                "message": "Unit updated successfully.",
                "unit": serializer.data
            }, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
    


# @login_required
# def unit(request, unit_id):
    
#     try:
#         unit = Unit.objects.get(prooperty__manager=request.user, pk=unit_id)
#     except Unit.DoesNotExist:
#         return JsonResponse({"error": "Unit not found in property."}, status=404)
    
#     if not request.user.is_manager:
#             return JsonResponse({"error": "Not authorized"}, status=403)
    
#     if request.method == "POST":
#         data = json.loads(request.body)
#         monthly_rent = data.get("monthly_rent").strip()
#         months_period = int(data.get("months_period", 0))
#         tenant_id = data.get("tenant_id")

#         tenant = get_object_or_404(User, pk=tenant_id, role="TENANT")

#         lease = Lease.objects.create(
#             monthly_rent=monthly_rent,
#             unit=unit,
#             tenant=tenant,
#             end_date=timezone.now().date() + relativedelta(months=months_period)
#         )

#         unit.is_occupied = True
#         unit.state = 'UNAVAILBLE'
#         unit.save()

#         return JsonResponse({"message": "Contract created successfully."}, status=201)
        
#     elif request.method == "DELETE":
#         if not unit.can_be_deleted():
#             return JsonResponse({"error": "Unit has an active lease."}, status=403)    
#         unit.delete()
#         return JsonResponse({"message": "Unit deleted successfully."})
        
#     elif request.method == "PUT":
#         if unit.has_active_lease():
#             return JsonResponse({"error": "Unit has an active lease."}, status=403)
                                
#         # As long as there is no active lease related to this specific unit
#         data = json.loads(request.body)
#         state = data.get("state", "").strip() # unit state

#         unit.is_occupied = False
#         unit.state = state
#         unit.save()

#         return JsonResponse({
#             "message": "Unit state updated successfully.",
                    
#         }, status=201)


# @login_required
# def payment(request, payment_id):
#     try:
#         payment = Payment.objects.get(lease__tenant=request.user, pk=payment_id)
#     except Unit.DoesNotExist:
#         return JsonResponse({"error": "Payment not found."}, status=404)
    
#     if request.method != "PUT":
#         return JsonResponse({"error": "PUT request required."}, status=400)
    
#     if request.user.is_tenant:
#         data = json.loads(request.body)
#         proof_file = data.get("proof_file", "")

#         if payment.status == 'PENDING':
#             payment.proof_file = proof_file
#             payment.save() 
#             return JsonResponse({"message": "Proof added successfully."}, status=201)

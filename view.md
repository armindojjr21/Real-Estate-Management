
# @login_required
# def index(request):    

    # if request.user.is_manager:

    #     properties = request.user.properties.all()

    #     confirmed_payments = Payment.objects.filter(
    #         status='PAID',
    #         lease__unit__property__manager=request.user
    #     )

    #     leases = Lease.objects.filter(
    #         unit__property__manager=request.user,
    #         is_active=True
    #     )
         
    #     return render(request, "management/index.html", {
    #         "properties": properties,
    #         "confirmed_payments": confirmed_payments,
    #         "leases": leases
    #     })
    
    # elif request.user.is_tenant:

    #     payments = Payment.objects.filter(
    #         lease__tenant=request.user,
    #         lease__is_active=True,
    #     )

    #     return render(request, "management/index.html", {
    #         "tenant": request.user,
    #         "payments": payments
    #     })
    


# @login_required
# def create_property(request):

#     # must be via POST
#     if request.method != "POST":
#         return JsonResponse({"error": "POST request required."}, status=400)
    
#     if request.user.is_manager:
#         data = json.loads(request.body)

#         name = data.get("name", "")
#         address = data.get("address", "")

#         property = Property.objects.create(
#             manager=request.user,
#             name=name.strip(),
#             address=address.strip()
#         )

#         return JsonResponse({
#             "message": "Property created successfully.",
#             "property_id": property.id
#         }, status=201)

@login_required
def property_view(request, property_id):

    # Query for requested email
    try:
        property = Property.objects.get(manager=request.user, pk=property_id)
    except Property.DoesNotExist:
        return JsonResponse({"error": "Property not found."}, status=404)
    
    units = Unit.objects.filter(property=property).select_related('property')

    
    if request.method == "GET":
        return JsonResponse([unit.serialize() for unit in units], safe=False)
        
    if request.method == "POST":
        if not request.user.is_manager:
            return JsonResponse({"error": "Not authorized"}, status=403)
        
        data = json.loads(request.body)
        unit_number = data.get("unit_number", "").strip()

        if property.units.filter(unit_number=unit_number).exists():
            return JsonResponse({"error": "Unit number already exists in this property."}, status=403)

        unit = Unit.objects.create(
            unit_number=unit_number,
            property=property
        )

        response_data = unit.serialize()
        response_data["message"] = "Unit added successfully."

        return JsonResponse(response_data, status=201)
from django.urls import path
from . import views

urlpatterns = [
    path("", views.index_api),
    path("create_property", views.create_property_api, name="create_property"),
    path("property_view/<int:property_id>", views.property_api, name="property_view"),
    path("unit/<int:unit_id>", views.unit_api, name="unit"),
    # path("payment/<int:payment_id>", views.property_view, name="payment")
]
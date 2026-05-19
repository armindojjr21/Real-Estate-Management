from django.urls import path
from django.contrib.auth import views as auth_views
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    # API Endpoints
    path('api/login/', views.CustomTokenObtainPairView.as_view(), name='api-login'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('api/logout/', views.api_logout, name='api-logout'),
    path('api/register/', views.api_register, name='api-register'),
    path('api/me/', views.api_current_user, name='api-current-user'),
    
    # Template-based views (legacy)
    path('login/', auth_views.LoginView.as_view(template_name='auth/login.html'), name='login'),
    path('logout/', auth_views.LogoutView.as_view(), name='logout'),
    path("register", views.register, name="register")
]
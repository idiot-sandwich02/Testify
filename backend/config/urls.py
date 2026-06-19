from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from .health import health

urlpatterns = [
    path('api/health/', health, name='api_health'),
    path('admin/', admin.site.urls),
    path('api/auth/', include('apps.users.urls')),
    path('api/generator/', include('apps.generator.urls')),
    path('api/testcases/', include('apps.testcases.urls')),
    path('api/exports/', include('apps.exports.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

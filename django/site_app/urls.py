from django.http import HttpResponse, JsonResponse
from django.urls import path

urlpatterns = [
    path("", lambda r: HttpResponse("<h1>Django is running</h1><p>Edit site_app/urls.py and push: Applyn Cloud deploys it.</p>")),
    path("health", lambda r: JsonResponse({"ok": True})),
]

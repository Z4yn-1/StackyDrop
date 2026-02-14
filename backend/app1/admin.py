from django.contrib import admin
from .models import Accounts,ContactRequest

@admin.register(ContactRequest)
class ContactRequestAdmin(admin.ModelAdmin):
    list_display = ("name", "phone", "message", "created_at")
    search_fields = ("name", "phone")

admin.site.register(Accounts)

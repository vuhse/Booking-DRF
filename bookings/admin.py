from django.contrib import admin

from .models import Booking, Resource, ResourceType


@admin.register(ResourceType)
class ResourceTypeAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug')
    search_fields = ('name', 'slug')


@admin.register(Resource)
class ResourceAdmin(admin.ModelAdmin):
    list_display = ('name', 'type', 'owner', 'is_active')
    list_filter = ('type', 'is_active')
    search_fields = ('name', 'description')


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ('resource', 'user', 'start', 'end', 'status')
    list_filter = ('status',)
    search_fields = ('resource__name', 'user__email')

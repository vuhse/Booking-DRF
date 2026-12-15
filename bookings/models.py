from django.conf import settings
from django.db import models
from django.db.models import F, Q


class ResourceType(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(unique=True)

    def __str__(self):
        return self.name


class Resource(models.Model):
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='resources'
    )
    type = models.ForeignKey(ResourceType, on_delete=models.PROTECT, related_name='resources')
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    capacity = models.PositiveIntegerField(default=1)
    price_per_slot = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    attributes = models.JSONField(default=dict, blank=True)

    open_time = models.TimeField(default='09:00')
    close_time = models.TimeField(default='18:00')
    slot_minutes = models.PositiveIntegerField(default=60)
    min_slots = models.PositiveIntegerField(default=1)
    max_slots = models.PositiveIntegerField(default=4)

    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class Booking(models.Model):
    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'
        CONFIRMED = 'confirmed', 'Confirmed'
        CANCELLED = 'cancelled', 'Cancelled'
        COMPLETED = 'completed', 'Completed'

    resource = models.ForeignKey(Resource, on_delete=models.PROTECT, related_name='bookings')
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='bookings'
    )
    start = models.DateTimeField()
    end = models.DateTimeField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    total_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-start']
        indexes = [models.Index(fields=['resource', 'start', 'end'])]
        constraints = [
            models.CheckConstraint(condition=Q(end__gt=F('start')), name='booking_end_after_start'),
        ]

    def __str__(self):
        return f'{self.resource} {self.start:%Y-%m-%d %H:%M} ({self.status})'
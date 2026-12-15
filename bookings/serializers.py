from rest_framework import serializers

from .models import Booking, Resource

ACTIVE_STATUSES = [Booking.Status.PENDING, Booking.Status.CONFIRMED]


class ResourceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Resource
        fields = '__all__'
        read_only_fields = ('owner',)


class BookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = '__all__'
        read_only_fields = ('user', 'status')

    def validate(self, attrs):
        def get(field):
            return attrs.get(field, getattr(self.instance, field, None))

        resource, start, end = get('resource'), get('start'), get('end')

        if end <= start:
            raise serializers.ValidationError('End must be after start')

        if not resource.is_active:
            raise serializers.ValidationError('Resource is not available')

        overlaps = Booking.objects.filter(
            resource=resource,
            status__in=ACTIVE_STATUSES,
            start__lt=end,
            end__gt=start,
        )
        
        if self.instance:
            overlaps = overlaps.exclude(pk=self.instance.pk)

        if overlaps.exists():
            raise serializers.ValidationError('This time slot is already booked')

        return attrs
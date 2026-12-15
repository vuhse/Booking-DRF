from rest_framework.serializers import ModelSerializer
from .models import Resource, Booking

class ResourceSerializer(ModelSerializer):
    class Meta:
        model = Resource
        fields = '__all__'

class BookingSerializer(ModelSerializer):
    class Meta:
        model = Booking
        fields = '__all__'
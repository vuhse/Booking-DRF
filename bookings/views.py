from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated, IsAuthenticatedOrReadOnly
from rest_framework.response import Response
from rest_framework.status import HTTP_400_BAD_REQUEST
from rest_framework.viewsets import ModelViewSet

from .models import Booking, Resource
from .permissions import BookingCreator, ResourceCreator
from .serializers import BookingSerializer, ResourceSerializer


class ResourceViewSet(ModelViewSet):
    queryset = Resource.objects.filter(is_active=True)
    serializer_class = ResourceSerializer
    permission_classes = [IsAuthenticatedOrReadOnly, ResourceCreator]
    filterset_fields = {
        'owner': ['exact'],
        'type': ['exact'],
        'capacity': ['exact', 'gte'],
        'price_per_slot': ['exact', 'gte', 'lte'],
    }

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class BookingViewSet(ModelViewSet):
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated, BookingCreator]
    filterset_fields = {
        'resource': ['exact'],
        'user': ['exact'],
        'status': ['exact'],
        'start': ['gte', 'lte'],
        'end': ['gte', 'lte'],
    }
    http_method_names = ['get', 'post', 'patch', 'head', 'options']

    def get_queryset(self):
        qs = Booking.objects.select_related('resource', 'user')
        return qs if self.request.user.is_staff else qs.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        booking = self.get_object()

        if booking.status in (Booking.Status.CANCELLED, Booking.Status.COMPLETED):
            return Response(
                {'message': f'Booking is already {booking.status}'},
                status=HTTP_400_BAD_REQUEST,
            )

        booking.status = Booking.Status.CANCELLED
        booking.save(update_fields=['status', 'updated_at'])
        return Response(self.get_serializer(booking).data)
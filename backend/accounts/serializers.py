from django.contrib.auth import get_user_model
from django.db import transaction
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from payments.models import Payment
from tenants.models import Membership, Tenant
from .agreement import CURRENT_AGREEMENT_VERSION

User = get_user_model()

class RegisterSerializers(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    password_confirm = serializers.CharField(write_only=True)
    class Meta:
        model = User
        fields = ["username", "email", "password", "password_confirm", "first_name", "last_name"]

    def validate(self, attrs):
        password = attrs.get("password")
        password_confirm = attrs.get("password_confirm")

        if password != password_confirm:
            raise serializers.ValidationError({"error": "Las contraseñas no coinciden"})

        return attrs
    @transaction.atomic()
    def create(self, validated_data):
        validated_data.pop("password_confirm", None)

        user = User.objects.create_user(**validated_data) # type: ignore

        tenant = Tenant.objects.create(name=f"Tienda de {user.username}")

        Membership.objects.create(user=user, tenant=tenant, role=Membership.Role.owner)

        # Registro con primer mes gratis: activa la suscripción por 30 días
        # y registra el pago inicial como aprobado.
        from tenants.services import activate_subscription

        activate_subscription(tenant, months=1)

        Payment.objects.create(
            tenant=tenant,
            description="Registro: Primer mes gratis",
            status=Payment.Status.APPROVED,
        )

        return user

class LoginSerializer(TokenObtainPairSerializer):
    pass

class UserSerializer(serializers.ModelSerializer):
    agreement_required_version = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id", "username", "email", "first_name", "last_name", "is_superuser",
            "agreement_version", "agreement_accepted_at", "agreement_required_version",
        ]
        read_only_fields = fields

    def get_agreement_required_version(self, user):
        return CURRENT_AGREEMENT_VERSION

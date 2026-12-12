from django.test import TestCase
from rest_framework.test import APIClient

from payments.models import Payment
from tenants.models import Subscription, Tenant


class RegisterPaymentTests(TestCase):
    def test_register_creates_tienda_con_primer_mes_gratis(self):
        res = APIClient().post(
            "/auth/register/",
            {
                "username": "panaderia",
                "email": "pan@example.com",
                "first_name": "Pan",
                "last_name": "Dero",
                "password": "claveSegura123",
                "password_confirm": "claveSegura123",
            },
            format="json",
        )
        self.assertEqual(res.status_code, 201)

        tenant = Tenant.objects.get(name="Tienda de panaderia")

        # Primer mes gratis: la tienda se registra con suscripción activa por 30 días.
        subscription = Subscription.objects.get(tenant=tenant)
        self.assertEqual(subscription.status, Subscription.Status.ACTIVE)

        # Se genera un pago inicial en estado APROBADO.
        payment = Payment.objects.get(tenant=tenant)
        self.assertEqual(payment.status, Payment.Status.APPROVED)
        self.assertEqual(payment.description, "Registro: Primer mes gratis")
"""Tests for the rules that protect money, stock and customer data."""
from decimal import Decimal

from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient

from accounts.models import User
from cart.models import Cart, CartItem
from core.models import SiteSettings
from orders.models import Order, OrderStatus, PaymentStatus
from payments.models import PaymentMethod
from products.models import Category, Product, ProductColor, ProductVariant
from reviews.models import ProductReview


def make_catalogue():
    category = Category.objects.create(name="Shoulder Bag", slug="shoulder-bag")
    product = Product.objects.create(
        name="Test Bag", slug="test-bag", sku="T-1", category=category,
        price=Decimal("500.00"), sale_price=Decimal("400.00"), stock_quantity=5,
    )
    colour = ProductColor.objects.create(product=product, name="Clay", slug="clay", hex_code="#B49B85")
    variant = ProductVariant.objects.create(
        product=product, name="Standard", sku="T-1-1", stock_quantity=5, color=colour
    )
    return category, product, colour, variant


class CatalogueApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.category, self.product, self.colour, self.variant = make_catalogue()

    def test_product_list_returns_current_price_from_database(self):
        response = self.client.get("/api/products/")
        self.assertEqual(response.status_code, 200)
        row = response.data["results"][0]
        self.assertEqual(row["current_price"]["amount_usd"], "400.00")
        self.assertTrue(row["is_on_sale"])
        self.assertEqual(row["discount_percent"], 20)

    def test_inactive_products_are_hidden(self):
        self.product.is_active = False
        self.product.save()
        self.assertEqual(self.client.get("/api/products/").data["count"], 0)

    def test_pkr_prices_use_the_configured_rate(self):
        settings_obj = SiteSettings.load()
        settings_obj.usd_to_pkr_rate = Decimal("300.0000")
        settings_obj.save()
        row = self.client.get("/api/products/", {"currency": "PKR"}).data["results"][0]
        self.assertEqual(row["current_price"]["amount"], "120000")
        self.assertEqual(row["current_price"]["amount_usd"], "400.00")

    def test_unsupported_currency_is_rejected(self):
        response = self.client.get("/api/products/", {"currency": "EUR"})
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data["error"]["code"], "unsupported_currency")

    def test_search_matches_name_sku_category_and_colour(self):
        for term in ("Test Bag", "T-1", "Shoulder", "Clay"):
            with self.subTest(term=term):
                data = self.client.get("/api/products/search/", {"q": term}).data
                self.assertEqual(data["count"], 1, term)

    def test_colour_filter(self):
        self.assertEqual(self.client.get("/api/products/", {"color": "clay"}).data["count"], 1)
        self.assertEqual(self.client.get("/api/products/", {"color": "teal"}).data["count"], 0)

    def test_price_filter_uses_the_effective_price(self):
        self.assertEqual(self.client.get("/api/products/", {"max_price": "450"}).data["count"], 1)
        self.assertEqual(self.client.get("/api/products/", {"max_price": "350"}).data["count"], 0)


class CartTests(TestCase):
    def setUp(self):
        self.client = APIClient(enforce_csrf_checks=False)
        self.category, self.product, self.colour, self.variant = make_catalogue()

    def add(self, **overrides):
        payload = {"product_id": self.product.pk, "variant_id": self.variant.pk,
                   "color_id": self.colour.pk, "quantity": 1}
        payload.update(overrides)
        return self.client.post("/api/cart/items/", payload, format="json")

    def test_add_and_total(self):
        response = self.add(quantity=2)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["totals"]["subtotal"]["amount_usd"], "800.00")

    def test_quantity_beyond_stock_is_refused(self):
        response = self.add(quantity=9)
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data["error"]["code"], "insufficient_stock")

    def test_out_of_stock_is_refused(self):
        self.product.stock_quantity = 0
        self.product.save()
        self.variant.stock_quantity = 0
        self.variant.save()
        self.assertEqual(self.add().data["error"]["code"], "out_of_stock")

    def test_invalid_product_is_refused(self):
        response = self.add(product_id=999999)
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.data["error"]["code"], "product_not_found")

    def test_variant_from_another_product_is_refused(self):
        other = Product.objects.create(name="Other", slug="other", sku="T-2",
                                       category=self.category, price=Decimal("100"), stock_quantity=3)
        stray = ProductVariant.objects.create(product=other, name="S", sku="T-2-1", stock_quantity=3)
        self.assertEqual(self.add(variant_id=stray.pk).data["error"]["code"], "invalid_variant")

    def test_inactive_product_is_refused(self):
        self.product.is_active = False
        self.product.save()
        self.assertEqual(self.add().data["error"]["code"], "product_inactive")

    def test_quantity_limit_is_enforced(self):
        self.product.stock_quantity = 100
        self.product.save()
        self.variant.stock_quantity = 100
        self.variant.save()
        self.assertEqual(self.add(quantity=50).data["error"]["code"], "quantity_limit")

    def test_price_sent_by_the_client_is_ignored(self):
        response = self.client.post(
            "/api/cart/items/",
            {"product_id": self.product.pk, "variant_id": self.variant.pk, "quantity": 1,
             "price": "1.00", "unit_price": "1.00", "total": "1.00"},
            format="json",
        )
        self.assertEqual(response.data["totals"]["total"]["amount_usd"], "400.00")

    def test_cart_reflects_a_price_change_made_after_adding(self):
        self.add(quantity=1)
        self.product.sale_price = Decimal("250.00")
        self.product.save()
        self.variant.refresh_from_db()
        data = self.client.get("/api/cart/").data
        self.assertEqual(data["totals"]["subtotal"]["amount_usd"], "250.00")


class CheckoutTests(TestCase):
    def setUp(self):
        self.client = APIClient(enforce_csrf_checks=False)
        self.category, self.product, self.colour, self.variant = make_catalogue()
        PaymentMethod.objects.create(provider_key="cash_on_delivery", label="Cash on delivery",
                                     supported_currencies="USD,PKR")
        SiteSettings.load()

    CONTACT = {
        "full_name": "Amina Raza", "email": "amina@example.com", "phone": "+92 300 1234567",
        "address_line1": "14 Zamzama", "city": "Karachi", "country": "Pakistan",
    }

    def fill_cart(self, quantity=2):
        self.client.post("/api/cart/items/", {"product_id": self.product.pk,
                                              "variant_id": self.variant.pk,
                                              "color_id": self.colour.pk,
                                              "quantity": quantity}, format="json")

    def checkout(self, **overrides):
        payload = {**self.CONTACT, "currency": "USD", "payment_method": "cash_on_delivery"}
        payload.update(overrides)
        return self.client.post("/api/checkout/", payload, format="json")

    def test_order_totals_are_computed_server_side(self):
        self.fill_cart(2)
        response = self.checkout()
        self.assertEqual(response.status_code, 201)
        order = Order.objects.get(order_number=response.data["order_number"])
        self.assertEqual(order.total, Decimal("800.00"))
        self.assertEqual(order.subtotal_usd, Decimal("800.00"))
        self.assertEqual(order.status, OrderStatus.PENDING)
        self.assertEqual(order.payment_status, PaymentStatus.PENDING)

    def test_client_supplied_totals_are_ignored(self):
        self.fill_cart(1)
        response = self.checkout(total="1.00", subtotal="1.00", discount_amount="399.00",
                                 shipping_amount="-50.00")
        order = Order.objects.get(order_number=response.data["order_number"])
        self.assertEqual(order.total, Decimal("400.00"))
        self.assertEqual(order.discount_amount, Decimal("0"))

    def test_pkr_order_records_the_rate_and_converted_amounts(self):
        settings_obj = SiteSettings.load()
        settings_obj.usd_to_pkr_rate = Decimal("280.0000")
        settings_obj.save()
        self.fill_cart(1)
        response = self.checkout(currency="PKR")
        order = Order.objects.get(order_number=response.data["order_number"])
        self.assertEqual(order.currency, "PKR")
        self.assertEqual(order.exchange_rate, Decimal("280.0000"))
        self.assertEqual(order.total, Decimal("112000.00"))
        self.assertEqual(order.total_usd, Decimal("400.00"))

    def test_historical_prices_survive_a_rate_change(self):
        self.fill_cart(1)
        order_number = self.checkout(currency="PKR").data["order_number"]
        original = Order.objects.get(order_number=order_number).total
        settings_obj = SiteSettings.load()
        settings_obj.usd_to_pkr_rate = Decimal("400.0000")
        settings_obj.save()
        self.assertEqual(Order.objects.get(order_number=order_number).total, original)

    def test_stock_is_decremented_once(self):
        self.fill_cart(2)
        self.checkout()
        self.product.refresh_from_db()
        self.variant.refresh_from_db()
        self.assertEqual(self.product.stock_quantity, 3)
        self.assertEqual(self.variant.stock_quantity, 3)

    def test_checkout_fails_when_stock_disappears_first(self):
        self.fill_cart(2)
        Product.objects.filter(pk=self.product.pk).update(stock_quantity=1)
        response = self.checkout()
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data["error"]["code"], "insufficient_stock")
        self.assertEqual(Order.objects.count(), 0)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock_quantity, 1)

    def test_checkout_fails_when_a_product_is_deactivated_first(self):
        self.fill_cart(1)
        Product.objects.filter(pk=self.product.pk).update(is_active=False)
        self.assertEqual(self.checkout().data["error"]["code"], "product_inactive")
        self.assertEqual(Order.objects.count(), 0)

    def test_empty_cart_cannot_check_out(self):
        self.assertEqual(self.checkout().data["error"]["code"], "cart_empty")

    def test_unknown_payment_method_is_refused(self):
        self.fill_cart(1)
        response = self.checkout(payment_method="stripe")
        self.assertEqual(response.data["error"]["code"], "invalid_payment_method")
        self.assertEqual(Order.objects.count(), 0)

    def test_cart_is_cleared_after_a_successful_order(self):
        self.fill_cart(1)
        self.checkout()
        self.assertEqual(CartItem.objects.count(), 0)

    def test_cancelling_returns_stock(self):
        self.fill_cart(2)
        number = self.checkout().data["order_number"]
        user = User.objects.create_user(email="a@example.com", password="Str0ngPass!123")
        order = Order.objects.get(order_number=number)
        order.user = user
        order.save()
        self.client.force_authenticate(user)
        response = self.client.post(f"/api/orders/{number}/cancel/")
        self.assertEqual(response.status_code, 200)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock_quantity, 5)


class OrderAccessTests(TestCase):
    def setUp(self):
        self.client = APIClient(enforce_csrf_checks=False)
        self.category, self.product, self.colour, self.variant = make_catalogue()
        self.owner = User.objects.create_user(email="owner@example.com", password="Str0ngPass!123")
        self.other = User.objects.create_user(email="other@example.com", password="Str0ngPass!123")
        self.order = Order.objects.create(
            user=self.owner, full_name="Owner", email="owner@example.com", phone="123456789",
            address_line1="1 Road", city="Lahore", country="Pakistan",
            subtotal=Decimal("400"), total=Decimal("400"), subtotal_usd=Decimal("400"),
            total_usd=Decimal("400"),
        )

    def test_owner_can_read_their_order(self):
        self.client.force_authenticate(self.owner)
        self.assertEqual(self.client.get(f"/api/orders/{self.order.order_number}/").status_code, 200)

    def test_another_user_cannot_read_it(self):
        self.client.force_authenticate(self.other)
        response = self.client.get(f"/api/orders/{self.order.order_number}/")
        self.assertEqual(response.status_code, 404)

    def test_anonymous_visitor_cannot_read_it(self):
        self.assertEqual(self.client.get(f"/api/orders/{self.order.order_number}/").status_code, 404)

    def test_a_wrong_guest_token_is_refused(self):
        response = self.client.get(f"/api/orders/{self.order.order_number}/", {"token": "nope"})
        self.assertEqual(response.status_code, 404)

    def test_order_list_only_returns_your_own(self):
        Order.objects.create(
            user=self.other, full_name="Other", email="other@example.com", phone="1",
            address_line1="2 Road", city="Lahore", country="Pakistan",
            subtotal=Decimal("1"), total=Decimal("1"),
        )
        self.client.force_authenticate(self.owner)
        data = self.client.get("/api/orders/").data
        self.assertEqual(data["count"], 1)
        self.assertEqual(data["results"][0]["order_number"], self.order.order_number)

    def test_another_user_cannot_cancel_it(self):
        self.client.force_authenticate(self.other)
        response = self.client.post(f"/api/orders/{self.order.order_number}/cancel/")
        self.assertEqual(response.status_code, 404)
        self.order.refresh_from_db()
        self.assertNotEqual(self.order.status, OrderStatus.CANCELLED)


class AuthTests(TestCase):
    def setUp(self):
        self.client = APIClient(enforce_csrf_checks=False)

    def test_register_login_profile_logout(self):
        response = self.client.post("/api/auth/register/", {
            "email": "new@example.com", "password": "Str0ngPass!123", "first_name": "New",
        }, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertNotIn("password", response.data)
        self.client.post("/api/auth/logout/")
        login = self.client.post("/api/auth/login/",
                                 {"email": "new@example.com", "password": "Str0ngPass!123"},
                                 format="json")
        self.assertEqual(login.status_code, 200)
        self.assertEqual(self.client.get("/api/auth/me/").data["email"], "new@example.com")

    def test_password_is_hashed(self):
        self.client.post("/api/auth/register/",
                         {"email": "hash@example.com", "password": "Str0ngPass!123"}, format="json")
        user = User.objects.get(email="hash@example.com")
        self.assertNotEqual(user.password, "Str0ngPass!123")
        self.assertTrue(user.check_password("Str0ngPass!123"))

    def test_weak_password_is_refused(self):
        response = self.client.post("/api/auth/register/",
                                    {"email": "weak@example.com", "password": "12345"}, format="json")
        self.assertEqual(response.status_code, 400)

    def test_wrong_password_is_refused(self):
        User.objects.create_user(email="a@example.com", password="Str0ngPass!123")
        response = self.client.post("/api/auth/login/",
                                    {"email": "a@example.com", "password": "wrong"}, format="json")
        self.assertEqual(response.status_code, 400)

    def test_profile_requires_authentication(self):
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 403)


class CsrfTests(TestCase):
    def test_unsafe_request_without_a_csrf_token_is_rejected(self):
        client = APIClient(enforce_csrf_checks=True)
        response = client.post("/api/cart/items/", {"product_id": 1, "quantity": 1}, format="json")
        self.assertEqual(response.status_code, 403)


class FavoritesAndReviewTests(TestCase):
    def setUp(self):
        self.client = APIClient(enforce_csrf_checks=False)
        self.category, self.product, self.colour, self.variant = make_catalogue()
        self.user = User.objects.create_user(email="fan@example.com", password="Str0ngPass!123")

    def test_favorites_require_authentication(self):
        self.assertEqual(self.client.get("/api/favorites/").status_code, 403)
        self.assertEqual(self.client.post(f"/api/favorites/{self.product.pk}/").status_code, 403)

    def test_toggle_favorite(self):
        self.client.force_authenticate(self.user)
        self.assertTrue(self.client.post(f"/api/favorites/{self.product.pk}/").data["is_favorite"])
        self.assertEqual(self.client.get("/api/favorites/").data["count"], 1)
        self.assertFalse(self.client.post(f"/api/favorites/{self.product.pk}/").data["is_favorite"])
        self.assertEqual(self.client.get("/api/favorites/").data["count"], 0)

    def test_review_requires_authentication(self):
        response = self.client.post(f"/api/products/{self.product.slug}/reviews/",
                                    {"rating": 5}, format="json")
        self.assertEqual(response.status_code, 401)

    def test_review_updates_the_product_aggregate(self):
        self.client.force_authenticate(self.user)
        self.client.post(f"/api/products/{self.product.slug}/reviews/",
                         {"rating": 4, "title": "Good", "body": "Nice"}, format="json")
        self.product.refresh_from_db()
        self.assertEqual(self.product.rating_count, 1)
        self.assertEqual(self.product.rating_average, Decimal("4.00"))

    def test_second_review_updates_rather_than_duplicating(self):
        self.client.force_authenticate(self.user)
        self.client.post(f"/api/products/{self.product.slug}/reviews/", {"rating": 4}, format="json")
        self.client.post(f"/api/products/{self.product.slug}/reviews/", {"rating": 2}, format="json")
        self.assertEqual(ProductReview.objects.filter(product=self.product).count(), 1)
        self.product.refresh_from_db()
        self.assertEqual(self.product.rating_average, Decimal("2.00"))

    def test_rating_outside_one_to_five_is_refused(self):
        self.client.force_authenticate(self.user)
        for rating in (0, 6, -1):
            response = self.client.post(f"/api/products/{self.product.slug}/reviews/",
                                        {"rating": rating}, format="json")
            self.assertEqual(response.status_code, 400, rating)

    def test_a_user_cannot_delete_someone_elses_review(self):
        review = ProductReview.objects.create(product=self.product, user=self.user, rating=5)
        stranger = User.objects.create_user(email="x@example.com", password="Str0ngPass!123")
        self.client.force_authenticate(stranger)
        self.assertEqual(self.client.delete(f"/api/reviews/{review.pk}/").status_code, 404)


class ConfigTests(TestCase):
    def test_whatsapp_stays_disabled_until_the_owner_supplies_a_link(self):
        data = self.client.get("/api/config/").json()
        self.assertFalse(data["whatsapp"]["enabled"])
        self.assertEqual(data["whatsapp"]["url"], "")

    def test_configured_whatsapp_link_is_published(self):
        settings_obj = SiteSettings.load()
        settings_obj.whatsapp_order_url = "https://wa.me/000000000"
        settings_obj.whatsapp_ordering_enabled = True
        settings_obj.save()
        data = self.client.get("/api/config/").json()
        self.assertTrue(data["whatsapp"]["enabled"])
        self.assertEqual(data["whatsapp"]["url"], "https://wa.me/000000000")

    def test_config_publishes_both_currencies_and_the_rate(self):
        data = self.client.get("/api/config/").json()
        self.assertEqual([c["code"] for c in data["currencies"]], ["USD", "PKR"])
        self.assertEqual(data["base_currency"], "USD")

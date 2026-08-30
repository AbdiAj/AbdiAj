from django.contrib import admin
from django.utils.html import format_html

from orders.models import Order, OrderEvent, OrderItem, OrderStatus, PaymentStatus
from orders.services import cancel_order
from payments.models import Payment


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    can_delete = False
    fields = ("product_name", "sku", "variant_name", "color_name", "quantity",
              "unit_price", "total_price", "unit_price_usd")
    readonly_fields = fields

    def has_add_permission(self, request, obj=None):
        return False


class PaymentInline(admin.TabularInline):
    model = Payment
    extra = 0
    fields = ("provider_key", "status", "amount", "currency", "reference", "is_sandbox", "created_at")
    readonly_fields = ("provider_key", "amount", "currency", "reference", "is_sandbox", "created_at")


class OrderEventInline(admin.TabularInline):
    model = OrderEvent
    extra = 0
    fields = ("created_at", "label", "note", "created_by")
    readonly_fields = ("created_at",)


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("order_number", "created_at", "full_name", "email", "money",
                    "status_badge", "payment_badge", "source", "currency")
    list_filter = ("status", "payment_status", "source", "currency", "created_at")
    search_fields = ("order_number", "full_name", "email", "phone", "city",
                     "items__product_name", "items__sku")
    date_hierarchy = "created_at"
    inlines = [OrderItemInline, PaymentInline, OrderEventInline]
    list_per_page = 30
    save_on_top = True
    actions = ("mark_confirmed", "mark_processing", "mark_shipped", "mark_delivered",
               "mark_paid", "mark_refunded", "cancel_and_restock")
    readonly_fields = ("order_number", "user", "currency", "exchange_rate", "language",
                       "subtotal", "shipping_amount", "discount_amount", "total",
                       "subtotal_usd", "total_usd", "stock_committed", "source",
                       "guest_token", "created_at", "updated_at")
    fieldsets = (
        ("Order", {"fields": ("order_number", "status", "payment_status", "source",
                              "created_at", "updated_at")}),
        ("Customer", {"fields": ("user", "full_name", "email", "phone")}),
        ("Shipping address", {"fields": ("address_line1", "address_line2", "city", "state",
                                         "postal_code", "country", "notes")}),
        ("Money (recorded at purchase time)", {
            "fields": ("currency", "exchange_rate", "subtotal", "shipping_amount",
                       "discount_amount", "total", "subtotal_usd", "total_usd"),
            "description": "Historical amounts. They are never recalculated with today's rate.",
        }),
        ("Internal", {"fields": ("language", "stock_committed", "guest_token"),
                      "classes": ("collapse",)}),
    )

    def get_queryset(self, request):
        return super().get_queryset(request).prefetch_related("items")

    @admin.display(description="Total", ordering="total")
    def money(self, obj):
        return f"{obj.currency} {obj.total:,.2f}"

    @admin.display(description="Status", ordering="status")
    def status_badge(self, obj):
        colors = {
            OrderStatus.PENDING: "#8a6d1f", OrderStatus.CONFIRMED: "#2c6e49",
            OrderStatus.PROCESSING: "#1f5f8a", OrderStatus.SHIPPED: "#1f5f8a",
            OrderStatus.DELIVERED: "#2c6e49", OrderStatus.CANCELLED: "#b3261e",
        }
        return format_html('<b style="color:{}">{}</b>',
                           colors.get(obj.status, "#333"), obj.get_status_display())

    @admin.display(description="Payment", ordering="payment_status")
    def payment_badge(self, obj):
        colors = {
            PaymentStatus.PENDING: "#8a6d1f", PaymentStatus.PAID: "#2c6e49",
            PaymentStatus.FAILED: "#b3261e", PaymentStatus.REFUNDED: "#1f5f8a",
            PaymentStatus.CANCELLED: "#777",
        }
        return format_html('<b style="color:{}">{}</b>',
                           colors.get(obj.payment_status, "#333"), obj.get_payment_status_display())

    def _set_status(self, request, queryset, value, label):
        updated = queryset.update(status=value)
        for order in queryset:
            OrderEvent.objects.create(order=order, label=label, created_by=request.user)
        self.message_user(request, f"{updated} order(s) marked {label.lower()}.")

    @admin.action(description="Mark as confirmed")
    def mark_confirmed(self, request, queryset):
        self._set_status(request, queryset, OrderStatus.CONFIRMED, "Confirmed")

    @admin.action(description="Mark as processing")
    def mark_processing(self, request, queryset):
        self._set_status(request, queryset, OrderStatus.PROCESSING, "Processing")

    @admin.action(description="Mark as shipped")
    def mark_shipped(self, request, queryset):
        self._set_status(request, queryset, OrderStatus.SHIPPED, "Shipped")

    @admin.action(description="Mark as delivered")
    def mark_delivered(self, request, queryset):
        self._set_status(request, queryset, OrderStatus.DELIVERED, "Delivered")

    @admin.action(description="Mark payment as paid")
    def mark_paid(self, request, queryset):
        updated = queryset.update(payment_status=PaymentStatus.PAID)
        for order in queryset:
            OrderEvent.objects.create(order=order, label="Payment received", created_by=request.user)
        self.message_user(request, f"{updated} order(s) marked paid.")

    @admin.action(description="Mark payment as refunded")
    def mark_refunded(self, request, queryset):
        updated = queryset.update(payment_status=PaymentStatus.REFUNDED)
        self.message_user(request, f"{updated} order(s) marked refunded.")

    @admin.action(description="Cancel and return stock")
    def cancel_and_restock(self, request, queryset):
        cancelled = 0
        for order in queryset:
            if order.is_cancellable:
                cancel_order(order, actor=request.user, note="Cancelled from admin.")
                cancelled += 1
        self.message_user(request, f"{cancelled} order(s) cancelled and restocked.")


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ("order", "product_name", "sku", "variant_name", "color_name",
                    "quantity", "unit_price", "total_price")
    search_fields = ("order__order_number", "product_name", "sku")
    list_filter = ("order__status",)
    readonly_fields = [f.name for f in OrderItem._meta.fields]

    def has_add_permission(self, request):
        return False

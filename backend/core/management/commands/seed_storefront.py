"""Seed the storefront with a demo catalogue, content and imagery.

Run once after migrating:  python manage.py seed_storefront

The product photography generated here is procedural placeholder imagery. The
owner replaces it with real photographs from Django Admin - no code changes.
"""
import random
from decimal import Decimal

from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from accounts.models import User
from content.models import Banner, HeroSlide, InstagramPost, JournalPost, MarqueeItem, Page, ServiceFeature
from core import imagery
from core.models import SiteSettings
from payments.models import PaymentMethod
from products.models import Category, Product, ProductColor, ProductImage, ProductVariant
from reviews.models import ProductReview, refresh_product_rating

CATEGORIES = [
    ("Shoulder Bag", "شولڈر بیگ", "Soft, sculptural shapes that sit close to the body."),
    ("Crossbody Bag", "کراس باڈی بیگ", "Hands-free pieces cut for movement."),
    ("Top Handle Bag", "ٹاپ ہینڈل بیگ", "Structured silhouettes with an upright handle."),
    ("Handbag", "ہینڈ بیگ", "Everyday carry, finished like an evening piece."),
    ("Tote Bag", "ٹوٹ بیگ", "Generous volumes for long days."),
    ("Pouch", "پاؤچ", "Small leather goods and evening pieces."),
]

CATEGORY_UR_DESC = {
    "Shoulder Bag": "نرم اور سنورے ہوئے ڈیزائن جو جسم کے قریب رہتے ہیں۔",
    "Crossbody Bag": "چلتے پھرتے آسانی کے لیے تیار کیے گئے بیگ۔",
    "Top Handle Bag": "سیدھے ہینڈل کے ساتھ مضبوط ساخت والے بیگ۔",
    "Handbag": "روزمرہ کے استعمال کے لیے، شام کی محفل جیسی تکمیل کے ساتھ۔",
    "Tote Bag": "لمبے دنوں کے لیے کشادہ بیگ۔",
    "Pouch": "چھوٹے چمڑے کے سامان اور شام کے بیگ۔",
}


COLOR_LIBRARY = {
    "clay": ("Clay", "مٹیالا", "#B49B85"),
    "tan": ("Tan", "ہلکا بھورا", "#A9673A"),
    "beige": ("Beige", "بیج", "#CBBBA6"),
    "mocha": ("Mocha", "موکا", "#5C3F32"),
    "olive": ("Olive Green", "زیتونی سبز", "#4F5A42"),
    "chestnut": ("Chestnut", "شاہ بلوطی", "#7A4E34"),
    "black": ("Black", "سیاہ", "#2B2A29"),
    "caramel": ("Caramel", "کیریمل", "#A87542"),
    "espresso": ("Espresso", "گہرا بھورا", "#4A3428"),
    "sand": ("Sand", "ریتیلا", "#C9B79F"),
    "burgundy": ("Burgundy", "عنابی", "#6B3436"),
}

PRODUCTS = [
    {
        "name": "Mosaic Bag", "name_ur": "موزیک بیگ", "sku": "BG-MOS-001",
        "category": "Shoulder Bag", "style": "top_handle",
        "price": "695.00", "sale_price": "595.00", "stock": 18,
        "colors": ["clay", "chestnut", "beige"], "primary": "clay",
        "best": True, "featured": True,
        "description": "A quietly architectural shoulder bag in full-grain calfskin. The panelled front is "
                       "assembled by hand, then finished with an aged brass clasp and a rolled top handle.",
        "description_ur": "مکمل دانے دار چمڑے سے بنا ایک پُرسکون اور مضبوط ساخت والا شولڈر بیگ۔ سامنے کے "
                          "پینل ہاتھ سے جوڑے جاتے ہیں اور پرانی پیتل کی کلپ اور گول ہینڈل کے ساتھ مکمل کیے جاتے ہیں۔",
        "materials": "Full-grain calfskin, brass hardware, suede lining",
        "materials_ur": "مکمل دانے دار کاف اسکن، پیتل کا سامان، سویڈ استر",
        "variants": [("Standard", "معیاری", None, 12), ("Large", "بڑا", "80.00", 6)],
    },
    {
        "name": "Woven Crossbody", "name_ur": "بُنا ہوا کراس باڈی", "sku": "BG-WOV-002",
        "category": "Crossbody Bag", "style": "woven",
        "price": "625.00", "sale_price": "525.00", "stock": 14,
        "colors": ["tan", "chestnut", "caramel"], "primary": "tan",
        "best": True, "featured": True,
        "description": "Wide leather strips are woven over a padded frame, giving the body a soft, "
                       "quilted movement. Cut long enough to wear across the body.",
        "description_ur": "چوڑی چمڑے کی پٹیاں ایک نرم فریم پر بُنی جاتی ہیں، جس سے بیگ کو ہلکی اور "
                          "لچکدار حرکت ملتی ہے۔ کندھے سے ترچھا پہننے کے لیے لمبی پٹی۔",
        "materials": "Woven nappa leather, adjustable strap",
        "materials_ur": "بُنا ہوا نیپا چمڑا، قابلِ ایڈجسٹ پٹی",
        "variants": [("Standard", "معیاری", None, 14)],
    },
    {
        "name": "Elegance Tote", "name_ur": "ایلیگنس ٹوٹ", "sku": "BG-ELE-003",
        "category": "Top Handle Bag", "style": "tote",
        "price": "755.00", "sale_price": "645.00", "stock": 9,
        "colors": ["beige", "sand", "clay"], "primary": "beige",
        "best": True,
        "description": "An upright tote with a clean, unbroken front panel. Structured enough to stand "
                       "on its own, light enough to carry all day.",
        "description_ur": "سیدھا کھڑا رہنے والا ٹوٹ بیگ جس کا اگلا حصہ بالکل سادہ ہے۔ اتنا مضبوط کہ "
                          "خود کھڑا رہے، اور اتنا ہلکا کہ سارا دن اٹھایا جا سکے۔",
        "materials": "Saffiano-textured leather, cotton twill lining",
        "materials_ur": "سافیانو ساخت والا چمڑا، سوتی ٹوِل استر",
        "variants": [("Standard", "معیاری", None, 6), ("Large", "بڑا", "90.00", 3)],
    },
    {
        "name": "Luna Shoulder Bag", "name_ur": "لونا شولڈر بیگ", "sku": "BG-LUN-004",
        "category": "Shoulder Bag", "style": "crescent",
        "price": "575.00", "sale_price": "485.00", "stock": 21,
        "colors": ["mocha", "espresso", "clay"], "primary": "mocha",
        "best": True, "featured": True,
        "description": "A crescent shoulder bag that curves under the arm. Softly padded, with a single "
                       "hidden magnetic closure and no visible hardware.",
        "description_ur": "ہلال نما شولڈر بیگ جو بازو کے نیچے آرام سے بیٹھتا ہے۔ نرم گدے دار ساخت، "
                          "ایک پوشیدہ مقناطیسی بندش اور کوئی نمایاں دھاتی سامان نہیں۔",
        "materials": "Nappa leather, magnetic closure",
        "materials_ur": "نیپا چمڑا، مقناطیسی بندش",
        "variants": [("Standard", "معیاری", None, 21)],
    },
    {
        "name": "Saffiano Top Handle", "name_ur": "سافیانو ٹاپ ہینڈل", "sku": "BG-SAF-005",
        "category": "Handbag", "style": "tote",
        "price": "665.00", "sale_price": "575.00", "stock": 11,
        "colors": ["olive", "black", "espresso"], "primary": "olive",
        "regular": True,
        "description": "Cross-hatched saffiano leather over a firm frame, with twin top handles and a "
                       "detachable shoulder strap.",
        "description_ur": "مضبوط فریم پر چڑھا ہوا سافیانو چمڑا، دو ہینڈل اور الگ کی جانے والی "
                          "کندھے کی پٹی کے ساتھ۔",
        "materials": "Saffiano leather, detachable strap",
        "materials_ur": "سافیانو چمڑا، الگ ہونے والی پٹی",
        "variants": [("Standard", "معیاری", None, 11)],
    },
    {
        "name": "Classic Hobo", "name_ur": "کلاسک ہوبو", "sku": "BG-HOB-006",
        "category": "Shoulder Bag", "style": "crescent",
        "price": "615.00", "sale_price": "515.00", "stock": 16,
        "colors": ["chestnut", "caramel", "clay"], "primary": "chestnut",
        "regular": True,
        "description": "The slouched hobo, rebuilt in a heavier hide so it holds its drape season after "
                       "season. Wide shoulder strap, unlined interior pocket.",
        "description_ur": "روایتی ہوبو بیگ، بھاری چمڑے میں دوبارہ تیار کیا گیا تاکہ اس کی ساخت "
                          "برسوں برقرار رہے۔ چوڑی کندھے کی پٹی اور اندرونی جیب۔",
        "materials": "Vegetable-tanned hide",
        "materials_ur": "سبزیوں سے رنگا ہوا چمڑا",
        "variants": [("Standard", "معیاری", None, 16)],
    },
    {
        "name": "Minimal Crossbody", "name_ur": "منیمل کراس باڈی", "sku": "BG-MIN-007",
        "category": "Crossbody Bag", "style": "baguette",
        "price": "565.00", "sale_price": "475.00", "stock": 24,
        "colors": ["black", "espresso", "burgundy"], "primary": "black",
        "regular": True,
        "description": "A narrow baguette with a shortened strap, cut to sit high under the arm. "
                       "Two interior card slots, nothing else.",
        "description_ur": "چھوٹی پٹی کے ساتھ ایک تنگ بیگیٹ، جو بازو کے نیچے اونچا بیٹھتا ہے۔ "
                          "اندر کارڈ کے دو خانے، اور کچھ نہیں۔",
        "materials": "Smooth calfskin, gold-tone rings",
        "materials_ur": "ہموار کاف اسکن، سنہری رنگ کے چھلے",
        "variants": [("Standard", "معیاری", None, 24)],
    },
    {
        "name": "Soft Shoulder Bag", "name_ur": "سافٹ شولڈر بیگ", "sku": "BG-SOF-008",
        "category": "Shoulder Bag", "style": "pouch",
        "price": "685.00", "sale_price": "535.00", "stock": 13,
        "colors": ["caramel", "sand", "mocha"], "primary": "caramel",
        "regular": True, "featured": True,
        "description": "An unstructured pouch that folds around what it carries. Gathered at the seam, "
                       "finished with a knotted leather cord.",
        "description_ur": "بغیر سخت ڈھانچے کا پاؤچ جو اپنے سامان کے گرد ڈھل جاتا ہے۔ سلائی پر "
                          "سمیٹا ہوا اور چمڑے کی گرہ دار ڈوری کے ساتھ مکمل۔",
        "materials": "Washed lambskin",
        "materials_ur": "دھویا ہوا لیمب اسکن",
        "variants": [("Standard", "معیاری", None, 13)],
    },
    {
        "name": "Structured Satchel", "name_ur": "اسٹرکچرڈ سیچل", "sku": "BG-STR-009",
        "category": "Handbag", "style": "top_handle",
        "price": "735.00", "sale_price": "625.00", "stock": 7,
        "colors": ["espresso", "black", "chestnut"], "primary": "espresso",
        "regular": True,
        "description": "A firm satchel with a flap front and a recessed turn-lock. Fits a slim laptop "
                       "without changing shape.",
        "description_ur": "سامنے فلیپ اور اندر دھنسے ہوئے ٹرن لاک کے ساتھ ایک مضبوط سیچل۔ "
                          "پتلا لیپ ٹاپ رکھنے پر بھی اپنی ساخت برقرار رکھتا ہے۔",
        "materials": "Boarded leather, turn-lock closure",
        "materials_ur": "بورڈڈ چمڑا، ٹرن لاک بندش",
        "variants": [("Standard", "معیاری", None, 7)],
    },
    {
        "name": "Atelier Pouch", "name_ur": "ایٹیلیئر پاؤچ", "sku": "BG-ATP-010",
        "category": "Pouch", "style": "pouch",
        "price": "445.00", "sale_price": None, "stock": 30,
        "colors": ["sand", "clay", "black"], "primary": "sand",
        "new": True,
        "description": "The studio pouch, sized for a phone, a card holder and very little else.",
        "description_ur": "اسٹوڈیو پاؤچ، جس میں فون، کارڈ ہولڈر اور بس اتنا ہی سامان آتا ہے۔",
        "materials": "Grained leather",
        "materials_ur": "دانے دار چمڑا",
        "variants": [("Standard", "معیاری", None, 30)],
    },
    {
        "name": "Rivage Baguette", "name_ur": "ریواج بیگیٹ", "sku": "BG-RIV-011",
        "category": "Crossbody Bag", "style": "baguette",
        "price": "495.00", "sale_price": "425.00", "stock": 19,
        "colors": ["burgundy", "black", "tan"], "primary": "burgundy",
        "new": True, "regular": True,
        "description": "A low, elongated baguette in a deep burgundy finish, made for evenings.",
        "description_ur": "گہرے عنابی رنگ میں ایک نیچی اور لمبی بیگیٹ، شام کی محفلوں کے لیے۔",
        "materials": "Polished calfskin",
        "materials_ur": "چمکدار کاف اسکن",
        "variants": [("Standard", "معیاری", None, 19)],
    },
    {
        "name": "Grand Tote", "name_ur": "گرینڈ ٹوٹ", "sku": "BG-GRA-012",
        "category": "Tote Bag", "style": "tote",
        "price": "815.00", "sale_price": "695.00", "stock": 5,
        "colors": ["sand", "espresso", "olive"], "primary": "sand",
        "new": True, "featured": True,
        "description": "The largest piece in the collection. Open top, reinforced base, and handles "
                       "long enough to carry over a coat.",
        "description_ur": "مجموعے کا سب سے بڑا بیگ۔ کھلا اوپری حصہ، مضبوط بنیاد اور اتنے لمبے "
                          "ہینڈل کہ کوٹ کے اوپر سے بھی اٹھایا جا سکے۔",
        "materials": "Vegetable-tanned hide, reinforced base",
        "materials_ur": "سبزیوں سے رنگا ہوا چمڑا، مضبوط بنیاد",
        "variants": [("Standard", "معیاری", None, 3), ("Large", "بڑا", "110.00", 2)],
    },
]

HERO_SLIDES = [
    {
        "heading": "Future-Ready Fashion", "heading_ur": "مستقبل کے لیے تیار فیشن",
        "body": "From oversized silhouettes to innovative materials, we push the boundaries of modern "
                "streetwear while staying true to the culture.",
        "body_ur": "بڑے سائز کے ڈیزائن سے لے کر جدید مواد تک، ہم اپنی روایت پر قائم رہتے ہوئے "
                   "جدید اسٹریٹ ویئر کی حدود کو آگے بڑھاتے ہیں۔",
        "colours": ["tan", "chestnut", "caramel", "mocha"],
        "marker": ("Limited Drops,", "Maximum Impact", "محدود مجموعہ،", "بھرپور تاثر"),
    },
    {
        "heading": "The Winter Atelier", "heading_ur": "سرمائی ایٹیلیئر",
        "body": "Deep leathers, brushed brass and a quieter palette. Made in small runs in our own workshop.",
        "body_ur": "گہرے چمڑے، تراشا ہوا پیتل اور ایک پُرسکون رنگ پیلٹ۔ ہماری اپنی ورکشاپ میں "
                   "محدود تعداد میں تیار کیا گیا۔",
        "colours": ["espresso", "mocha", "chestnut", "black"],
        "marker": ("Made By Hand,", "Built To Last", "دستکاری سے تیار،", "دیرپا معیار"),
    },
    {
        "heading": "Softly Structured", "heading_ur": "نرم مگر مضبوط",
        "body": "Shapes that hold their line without holding you back. The new season in full-grain calfskin.",
        "body_ur": "ایسے ڈیزائن جو اپنی ساخت برقرار رکھتے ہیں مگر آپ کو محدود نہیں کرتے۔ نئے موسم کا "
                   "مجموعہ مکمل دانے دار چمڑے میں۔",
        "colours": ["clay", "beige", "sand", "caramel"],
        "marker": ("New Season,", "Quiet Luxury", "نیا موسم،", "پُروقار سادگی"),
    },
    {
        "heading": "Carried Every Day", "heading_ur": "ہر روز کا ساتھی",
        "body": "Bags designed for the commute, the desk and the long walk home. Nothing decorative.",
        "body_ur": "سفر، دفتر اور گھر تک کے لمبے راستے کے لیے بنائے گئے بیگ۔ کوئی غیر ضروری سجاوٹ نہیں۔",
        "colours": ["olive", "espresso", "black", "clay"],
        "marker": ("Everyday Carry,", "Evening Finish", "روزمرہ استعمال،", "شاندار تکمیل"),
    },
    {
        "heading": "The Archive Edit", "heading_ur": "آرکائیو مجموعہ",
        "body": "Six shapes from our first collection, remade once and never again.",
        "body_ur": "ہمارے پہلے مجموعے کے چھ ڈیزائن، صرف ایک بار دوبارہ تیار کیے گئے۔",
        "colours": ["burgundy", "chestnut", "tan", "sand"],
        "marker": ("Limited Drops,", "Maximum Impact", "محدود مجموعہ،", "بھرپور تاثر"),
    },
]

MARQUEE = [
    ("Trusted Reviews", "مستند تبصرے", True),
    ("Over 10,000 Happy Customers", "10,000 سے زائد مطمئن گاہک", False),
    ("Worldwide Free Shipping", "دنیا بھر میں مفت ترسیل", False),
    ("Easy Returns & Exchanges", "آسان واپسی اور تبادلہ", False),
    ("100% Secure Payment", "100% محفوظ ادائیگی", False),
]

SERVICES = [
    ("store", "Collect in Store", "دکان سے وصولی", "Pick up your order for free",
     "اپنا آرڈر مفت وصول کریں"),
    ("returns", "Free Returns", "مفت واپسی", "Easily return within 30 days",
     "30 دن کے اندر آسانی سے واپس کریں"),
    ("gift", "Gift Wrapping", "تحفے کی پیکنگ", "Make it special with gift wrap",
     "تحفے کی پیکنگ کے ساتھ اسے خاص بنائیں"),
    ("secure", "Secure Payment", "محفوظ ادائیگی", "100% secure checkout",
     "100% محفوظ چیک آؤٹ"),
]

REVIEW_TEXTS = [
    (5, "Better than the photographs", "The leather is heavier than I expected and the finish is immaculate. It has become the bag I reach for every morning."),
    (5, "Exactly right", "Holds its shape, holds everything I need, and looks better after a few weeks of wear."),
    (4, "Beautiful, slightly small", "Nothing to fault in the making. I would size up if you carry a laptop."),
    (5, "Worth it", "I hesitated at the price and I no longer do. The hardware still looks new after six months."),
    (5, "Quietly excellent", "No logos, no noise. People ask about it constantly."),
    (4, "Lovely colour", "The shade is deeper in person than on screen, which I prefer."),
    (5, "Arrived beautifully packed", "Delivery was quick and the packaging felt considered. The bag itself is flawless."),
    (4, "Good weight", "Substantial without being heavy. The strap is comfortable over a coat."),
    (5, "My third from this house", "Consistent quality across every piece I have bought."),
    (3, "Handsome but firm", "It takes a little time to soften. Once it does it is excellent."),
    (5, "Perfect everyday bag", "Slim enough for the office and smart enough for the evening."),
]

DEMO_CUSTOMERS = [
    ("amina.raza@example.com", "Amina", "Raza"), ("sara.khan@example.com", "Sara", "Khan"),
    ("hina.malik@example.com", "Hina", "Malik"), ("noor.abbas@example.com", "Noor", "Abbas"),
    ("laila.iqbal@example.com", "Laila", "Iqbal"), ("zara.ahmed@example.com", "Zara", "Ahmed"),
    ("maya.fernandes@example.com", "Maya", "Fernandes"), ("elif.demir@example.com", "Elif", "Demir"),
    ("clara.moreau@example.com", "Clara", "Moreau"), ("june.park@example.com", "June", "Park"),
    ("iris.lindqvist@example.com", "Iris", "Lindqvist"), ("dana.haddad@example.com", "Dana", "Haddad"),
]


class Command(BaseCommand):
    help = "Populate the storefront with demo catalogue, content and generated imagery."

    def add_arguments(self, parser):
        parser.add_argument("--reset", action="store_true",
                            help="Delete existing demo catalogue and content first.")
        parser.add_argument("--skip-images", action="store_true",
                            help="Seed records without regenerating imagery (much faster).")

    @transaction.atomic
    def handle(self, *args, **options):
        self.skip_images = options["skip_images"]
        random.seed(11)

        if options["reset"]:
            self.stdout.write("Clearing existing demo data...")
            ProductReview.objects.all().delete()
            Product.objects.all().delete()
            Category.objects.all().delete()
            HeroSlide.objects.all().delete()
            MarqueeItem.objects.all().delete()
            Banner.objects.all().delete()
            ServiceFeature.objects.all().delete()
            InstagramPost.objects.all().delete()
            JournalPost.objects.all().delete()
            Page.objects.all().delete()

        self.seed_settings()
        categories = self.seed_categories()
        products = self.seed_products(categories)
        self.seed_reviews(products)
        self.seed_content()
        self.seed_payment_methods()
        self.stdout.write(self.style.SUCCESS(
            f"Seeded {len(products)} products across {len(categories)} categories."
        ))

    # ------------------------------------------------------------------ pieces
    def seed_settings(self):
        settings_obj = SiteSettings.load()
        settings_obj.usd_to_pkr_rate = Decimal("279.0000")
        settings_obj.shipping_flat_usd = Decimal("0.00")
        settings_obj.contact_email = settings_obj.contact_email or "hello@bogo.example"
        settings_obj.instagram_handle = "bogo"
        settings_obj.save()

    def seed_categories(self):
        categories = {}
        for order, (name, name_ur, description) in enumerate(CATEGORIES):
            category, _ = Category.objects.update_or_create(
                name=name,
                defaults={
                    "name_ur": name_ur, "description": description,
                    "description_ur": CATEGORY_UR_DESC[name],
                    "display_order": order, "is_active": True,
                },
            )
            categories[name] = category
        return categories

    def seed_products(self, categories):
        products = []
        for order, spec in enumerate(PRODUCTS):
            product, _ = Product.objects.update_or_create(
                sku=spec["sku"],
                defaults={
                    "name": spec["name"], "name_ur": spec["name_ur"],
                    "category": categories[spec["category"]],
                    "subtitle": COLOR_LIBRARY[spec["primary"]][0],
                    "subtitle_ur": COLOR_LIBRARY[spec["primary"]][1],
                    "description": spec["description"], "description_ur": spec["description_ur"],
                    "materials": spec["materials"], "materials_ur": spec["materials_ur"],
                    "price": Decimal(spec["price"]),
                    "sale_price": Decimal(spec["sale_price"]) if spec["sale_price"] else None,
                    "stock_quantity": spec["stock"],
                    "is_active": True,
                    "is_featured": spec.get("featured", False),
                    "is_best_seller": spec.get("best", False),
                    "is_regular_seller": spec.get("regular", False),
                    "is_new_arrival": spec.get("new", False),
                    "display_order": order,
                },
            )

            colours = {}
            for index, key in enumerate(spec["colors"]):
                label, label_ur, hex_code = COLOR_LIBRARY[key]
                colour, _ = ProductColor.objects.update_or_create(
                    product=product, slug=key,
                    defaults={"name": label, "name_ur": label_ur, "hex_code": hex_code,
                              "display_order": index, "is_active": True},
                )
                colours[key] = colour

            for index, (name, name_ur, extra, stock) in enumerate(spec["variants"]):
                ProductVariant.objects.update_or_create(
                    sku=f"{spec['sku']}-{index + 1}",
                    defaults={
                        "product": product, "name": name, "name_ur": name_ur,
                        "price_override": (Decimal(spec["sale_price"] or spec["price"]) + Decimal(extra))
                        if extra else None,
                        "stock_quantity": stock, "display_order": index, "is_active": True,
                    },
                )

            if not self.skip_images:
                self.attach_product_images(product, spec, colours)
            products.append(product)
        return products

    def attach_product_images(self, product, spec, colours):
        if product.images.exists():
            return
        shots = [
            (spec["primary"], 1.0, True),
            (spec["colors"][1] if len(spec["colors"]) > 1 else spec["primary"], 1.12, False),
        ]
        for index, (colour_key, zoom, is_primary) in enumerate(shots):
            image = imagery.product_shot(spec["style"], colour_key, size=(900, 1050),
                                         seed=hash(spec["sku"] + colour_key) % 9999, zoom=zoom)
            record = ProductImage(
                product=product,
                alt_text=f"{product.name} in {COLOR_LIBRARY[colour_key][0]}",
                alt_text_ur=f"{product.name_ur} - {COLOR_LIBRARY[colour_key][1]}",
                color=colours.get(colour_key),
                display_order=index, is_primary=is_primary,
            )
            record.image.save(f"{product.slug}-{colour_key}-{index}.jpg",
                              ContentFile(imagery.to_bytes(image).read()), save=False)
            record.save()
        self.stdout.write(f"  imagery: {product.name}")

    def seed_reviews(self, products):
        customers = []
        for email, first, last in DEMO_CUSTOMERS:
            user, created = User.objects.get_or_create(
                email=email, defaults={"first_name": first, "last_name": last}
            )
            if created:
                user.set_unusable_password()
                user.save(update_fields=["password"])
            customers.append(user)

        for product in products:
            if product.reviews.exists():
                continue
            sample = random.sample(customers, random.randint(5, 10))
            for user in sample:
                rating, title, body = random.choice(REVIEW_TEXTS)
                ProductReview.objects.get_or_create(
                    product=product, user=user,
                    defaults={"rating": rating, "title": title, "body": body,
                              "is_verified_purchase": True, "is_approved": True},
                )
            refresh_product_rating(product.pk)

    def seed_content(self):
        for order, slide in enumerate(HERO_SLIDES):
            if HeroSlide.objects.filter(heading=slide["heading"]).exists():
                continue
            label, sublabel, label_ur, sublabel_ur = slide["marker"]
            record = HeroSlide(
                heading=slide["heading"], heading_ur=slide["heading_ur"],
                body=slide["body"], body_ur=slide["body_ur"],
                cta_label="Shop now", cta_label_ur="ابھی خریدیں", cta_url="/shop",
                marker_label=label, marker_sublabel=sublabel,
                marker_label_ur=label_ur, marker_sublabel_ur=sublabel_ur,
                image_alt="Leather bags arranged on a stone plinth",
                image_alt_ur="پتھر کے چبوترے پر رکھے ہوئے چمڑے کے بیگ",
                display_order=order, is_active=True,
            )
            if not self.skip_images:
                image = imagery.hero_shot(slide["colours"], size=(2400, 1300), seed=order + 3)
                record.image.save(f"hero-{order + 1}.jpg",
                                  ContentFile(imagery.to_bytes(image, 84).read()), save=False)
            record.save()
            self.stdout.write(f"  hero: {slide['heading']}")

        for order, (label, label_ur, stars) in enumerate(MARQUEE):
            MarqueeItem.objects.update_or_create(
                label=label,
                defaults={"label_ur": label_ur, "show_stars": stars,
                          "display_order": order, "is_active": True},
            )

        for order, (icon, title, title_ur, description, description_ur) in enumerate(SERVICES):
            ServiceFeature.objects.update_or_create(
                title=title,
                defaults={"icon": icon, "title_ur": title_ur, "description": description,
                          "description_ur": description_ur, "display_order": order, "is_active": True},
            )

        if not Banner.objects.filter(placement=Banner.EDITORIAL).exists():
            banner = Banner(
                placement=Banner.EDITORIAL,
                title="Shop Regular Seller", title_ur="باقاعدہ فروخت ہونے والی مصنوعات",
                subtitle="Browse, select, and order your perfect pieces in just a few steps.",
                subtitle_ur="چند ہی مراحل میں اپنی پسندیدہ اشیاء دیکھیں، منتخب کریں اور آرڈر کریں۔",
                cta_label="View More", cta_label_ur="مزید دیکھیں", cta_url="/shop",
                image_alt="A leather bag photographed in a colonnade",
                image_alt_ur="ستونوں کے درمیان چمڑے کے بیگ کی تصویر",
                display_order=0,
            )
            if not self.skip_images:
                image = imagery.editorial_shot(size=(2400, 900), seed=21)
                banner.image.save("editorial-1.jpg",
                                  ContentFile(imagery.to_bytes(image, 84).read()), save=False)
            banner.save()

        if not Banner.objects.filter(placement=Banner.PROMO).exists():
            promo = Banner(
                placement=Banner.PROMO,
                title="Invite a Friend", title_ur="دوست کو مدعو کریں",
                subtitle="Spread the word and get extra rewards!",
                subtitle_ur="بات پھیلائیں اور اضافی انعامات حاصل کریں!",
                cta_label="Shop now", cta_label_ur="ابھی خریدیں", cta_url="/shop",
                image_alt="Two bags from the new season",
                image_alt_ur="نئے موسم کے دو بیگ",
                display_order=0,
            )
            if not self.skip_images:
                image = imagery.editorial_shot(size=(1800, 700), seed=33,
                                               palette=((225, 208, 186), (168, 142, 116)),
                                               bag="top_handle", colour="caramel")
                promo.image.save("promo-1.jpg",
                                 ContentFile(imagery.to_bytes(image, 86).read()), save=False)
            promo.save()

        instagram = [("chestnut", "top_handle"), ("burgundy", "woven"), ("tan", "crescent"),
                     ("caramel", "tote"), ("espresso", "baguette")]
        if not InstagramPost.objects.exists():
            for order, (colour, style) in enumerate(instagram):
                post = InstagramPost(
                    caption="From the atelier", caption_ur="ایٹیلیئر سے",
                    display_order=order, is_active=True,
                )
                if not self.skip_images:
                    image = imagery.square_shot(colour, style, size=(700, 700), seed=order + 41)
                    post.image.save(f"instagram-{order + 1}.jpg",
                                    ContentFile(imagery.to_bytes(image).read()), save=False)
                post.save()

        journal = [
            ("How a bag is made", "بیگ کیسے بنتا ہے",
             "Eleven pairs of hands, four weeks, and one hide.",
             "گیارہ جوڑی ہاتھ، چار ہفتے اور ایک چمڑا۔"),
            ("Caring for full-grain leather", "مکمل دانے دار چمڑے کی دیکھ بھال",
             "What to do, and the three things never to do.",
             "کیا کرنا چاہیے، اور وہ تین کام جو کبھی نہیں کرنے چاہئیں۔"),
            ("The archive, reopened", "آرکائیو، دوبارہ کھلا",
             "Six shapes from the first collection return for one season.",
             "پہلے مجموعے کے چھ ڈیزائن ایک موسم کے لیے واپس آ رہے ہیں۔"),
        ]
        for order, (title, title_ur, excerpt, excerpt_ur) in enumerate(journal):
            if JournalPost.objects.filter(title=title).exists():
                continue
            post = JournalPost(
                title=title, title_ur=title_ur, excerpt=excerpt, excerpt_ur=excerpt_ur,
                body=f"{excerpt}\n\nEvery piece begins as a single hide, chosen by hand at the tannery "
                     f"and rested before it is cut. Nothing is rushed, and nothing leaves the workshop "
                     f"until it has been checked twice.",
                body_ur=f"{excerpt_ur}\n\nہر بیگ ایک ہی چمڑے سے شروع ہوتا ہے، جسے ہاتھ سے منتخب کیا "
                        f"جاتا ہے اور کاٹنے سے پہلے آرام دیا جاتا ہے۔ کوئی کام جلدی میں نہیں ہوتا، "
                        f"اور کوئی چیز دو بار جانچے بغیر ورکشاپ سے باہر نہیں جاتی۔",
                published_at=timezone.now(), is_published=True,
            )
            if not self.skip_images:
                image = imagery.editorial_shot(size=(1400, 900), seed=order + 51,
                                               bag="woven", colour="chestnut")
                post.cover_image.save(f"journal-{order + 1}.jpg",
                                      ContentFile(imagery.to_bytes(image).read()), save=False)
            post.save()

        Page.objects.update_or_create(
            slug="about",
            defaults={
                "title": "About", "title_ur": "ہمارے بارے میں",
                "intro": "We make a small number of bags each season, entirely in our own workshop.",
                "intro_ur": "ہم ہر موسم میں محدود تعداد میں بیگ بناتے ہیں، مکمل طور پر اپنی ورکشاپ میں۔",
                "body": "BOGO began with one shape and one hide.\n\nEverything we sell is cut, stitched "
                        "and finished by the same eleven people. We do not run sample sales, we do not "
                        "discount to clear stock, and we do not make more than we can check by hand.\n\n"
                        "If a piece is not right, we will repair it. If it cannot be repaired, we will "
                        "replace it.",
                "body_ur": "بوگو کا آغاز ایک ڈیزائن اور ایک چمڑے سے ہوا۔\n\nہم جو کچھ بیچتے ہیں وہ انہی "
                           "گیارہ افراد کے ہاتھوں کاٹا، سیا اور مکمل کیا جاتا ہے۔ ہم نمونہ سیل نہیں لگاتے، "
                           "اسٹاک ختم کرنے کے لیے رعایت نہیں دیتے، اور اتنا نہیں بناتے جتنا ہاتھ سے جانچ نہ سکیں۔"
                           "\n\nاگر کوئی چیز درست نہ ہو تو ہم اس کی مرمت کریں گے۔ اگر مرمت ممکن نہ ہو تو "
                           "اسے تبدیل کر دیں گے۔",
                "is_published": True,
            },
        )
        Page.objects.update_or_create(
            slug="contact",
            defaults={
                "title": "Contact", "title_ur": "رابطہ",
                "intro": "We answer every message within one working day.",
                "intro_ur": "ہم ہر پیغام کا جواب ایک کاروباری دن کے اندر دیتے ہیں۔",
                "body": "For orders, repairs and anything else, write to us and a person will reply.\n\n"
                        "The workshop is open to visitors by appointment.",
                "body_ur": "آرڈر، مرمت یا کسی بھی اور معاملے کے لیے ہمیں لکھیں، ایک انسان آپ کو جواب دے گا۔"
                           "\n\nورکشاپ وقت طے کر کے دیکھی جا سکتی ہے۔",
                "is_published": True,
            },
        )

    def seed_payment_methods(self):
        PaymentMethod.objects.update_or_create(
            provider_key="cash_on_delivery",
            defaults={
                "label": "Cash on delivery", "label_ur": "ڈیلیوری پر ادائیگی",
                "description": "Pay the courier when your order arrives.",
                "description_ur": "آرڈر پہنچنے پر کورئیر کو ادائیگی کریں۔",
                "supported_currencies": "PKR", "display_order": 0, "is_active": True,
            },
        )
        PaymentMethod.objects.update_or_create(
            provider_key="bank_transfer",
            defaults={
                "label": "Bank transfer", "label_ur": "بینک ٹرانسفر",
                "description": "Transfer the total and we will confirm your order.",
                "description_ur": "کل رقم منتقل کریں، ہم آپ کے آرڈر کی تصدیق کر دیں گے۔",
                "instructions": "Account details are sent with your order confirmation email.",
                "instructions_ur": "اکاؤنٹ کی تفصیلات آپ کے آرڈر کی تصدیقی ای میل کے ساتھ بھیجی جاتی ہیں۔",
                "supported_currencies": "USD,PKR", "display_order": 1, "is_active": True,
            },
        )
        PaymentMethod.objects.update_or_create(
            provider_key="sandbox",
            defaults={
                "label": "Test payment (development only)",
                "label_ur": "آزمائشی ادائیگی (صرف ڈیویلپمنٹ کے لیے)",
                "description": "Records a sandbox payment. No money is taken.",
                "description_ur": "صرف آزمائشی ادائیگی درج کرتا ہے۔ کوئی رقم وصول نہیں کی جاتی۔",
                "supported_currencies": "USD,PKR", "display_order": 9, "is_active": True,
            },
        )

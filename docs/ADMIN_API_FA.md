# راهنمای جامع API مدیریت نقشیران (ویژه توسعه‌دهندگان و LLMها)

نسخه: 1.1  
پایه آدرس: `https://YOUR-NAGHSHIRAN-DOMAIN`  
واحد تمام قیمت‌ها: تومان. ارتباط فقط از طریق HTTPS.

## 1) احراز هویت

مدیر اصلی سایت (حساب رزروشده `akhavan`) از پنل مدیریت، تب «دسترسی API» کلید مستقل برای هر سیستم/عامل می‌سازد. کلید خام فقط یک‌بار نمایش داده می‌شود و در D1 فقط SHA-256 آن نگهداری می‌شود.

```http
Authorization: Bearer nq_live_YOUR_SECRET
Accept: application/json
Content-Type: application/json
```

ساخت، فهرست و ابطال کلیدها فقط با نشست مدیر اصلی انجام می‌شود؛ کلید API نمی‌تواند کلید دیگری بسازد یا لغو کند. کلیدها دارای اعتبار ۳۰/۹۰/۱۸۰/۳۶۵ روز یا بدون انقضا هستند. لغو کلید فوراً آن را بی‌اعتبار می‌کند.

**هشدار:** این کلیدها دسترسی مدیریتی کامل دارند. فقط در Secret Manager سمت سرور قرار دهید؛ نه در مرورگر، اپ موبایل، کد فرانت‌اند، GitHub یا prompt عمومی. هر عامل یک کلید جداگانه داشته باشد.

## 2) درخواست و پاسخ

تمام درخواست‌ها JSON هستند. برای POST/PATCH/DELETE از `Content-Type: application/json` استفاده کنید. پاسخ موفق JSON و پاسخ خطا شامل `error` است.

| کد | مفهوم |
|---|---|
| 200 | موفق |
| 201 | ایجاد شد |
| 400 | ورودی نامعتبر |
| 401/403 | احراز هویت/دسترسی رد شد |
| 404 | منبع یافت نشد |
| 409 | تعارض یا تغییر هم‌زمان |
| 503 | خطای موقت سرویس یا D1 |

## 3) محصولات

### فهرست و جست‌وجو
`GET /api/admin/products`  
اختیاری: `?code=1001`

### افزودن محصول
`POST /api/admin/products`

```json
{
  "code": 9001,
  "name": "توتال استیشن نمونه",
  "description": "شرح کامل و مشخصات فنی",
  "category": "توتال استیشن",
  "price": 125000000,
  "discountPercent": 5,
  "imageUrl": "/images/products/NQ-001/NQ-001_main.webp",
  "stock": 3,
  "isActive": true
}
```

کد محصول یکتا، قیمت و موجودی عدد صحیح و قیمت به تومان است. از مسیر تصویر موجود در سایت یا URL معتبر استفاده کنید.

### ویرایش
`PATCH /api/admin/products`

بدنه باید `id`، `expectedUpdatedAt` و `expectedStock` را از آخرین GET به همراه فیلدهای تغییرکرده داشته باشد. این دو مقدار برای جلوگیری از بازنویسی تغییر هم‌زمان ضروری‌اند. کد محصول شناسه URL ثابت است و در ویرایش تغییر نمی‌کند.

### حذف/بایگانی
`DELETE /api/admin/products`

```json
{ "id": 123 }
```

حذف نرم است و محصول را غیرفعال می‌کند؛ سوابق سفارش‌های قدیمی حفظ می‌شوند.

## 4) سفارش‌ها و فیش واریزی

### فهرست سفارش‌ها
`GET /api/admin/orders`

شامل اطلاعات ثبت‌شده سفارش، مشتری، تلفن، نشانی/روش تحویل، مبلغ، وضعیت، اقلام سفارش و شناسه مشتری است. داده تصویری فیش برای سبک ماندن پاسخ فهرست حذف شده است.

### جزئیات کامل و فیش
`GET /api/admin/orders/{id}`

این مسیر شامل `receiptImage` (تصویر/داده فیش) و اقلام سفارش است. فیش ممکن است بزرگ باشد؛ فقط در صورت نیاز دریافت کنید و در log یا پاسخ عمومی قرار ندهید.

### تغییر وضعیت
`PATCH /api/admin/orders`

```json
{
  "orderId": 123,
  "status": "approved",
  "adminNote": "فیش بررسی شد"
}
```

وضعیت‌های مجاز: `pending`، `approved`، `rejected`. تأیید فیش باید پس از بررسی واقعی تصویر توسط انسان انجام شود؛ OCR یا برداشت مدل به‌تنهایی مبنای تأیید پرداخت نیست. سفارش ردشده ممکن است غیرقابل بازگشت باشد.

## 5) مشتریان و حساب‌ها

`GET /api/admin/users` فهرست کاربران را با شناسه، نام کاربری، نام، تلفن، وضعیت مدیر و تاریخ عضویت برمی‌گرداند.

ساخت حساب مدیر جدید:

`PUT /api/admin/users`

```json
{
  "username": "store_operator",
  "fullName": "اپراتور فروشگاه",
  "phone": "09xxxxxxxxx",
  "password": "A-Long-Unique-Password-2026"
}
```

رمز باید حداقل ۱۲ بایت باشد. رمز خام ذخیره نمی‌شود و حساب با دسترسی مدیر ساخته می‌شود.

تغییر دسترسی مدیر حساب موجود:

`POST /api/admin/users`

اعطای دسترسی مدیر:
```json
{ "id": 456, "isAdmin": true }
```

لغو دسترسی مدیر:
```json
{ "id": 456, "isAdmin": false }
```

این مسیر حساب کاربری موجود را مدیر یا مشتری می‌کند؛ ساخت حساب جدید مشتری از مسیر ثبت‌نام عمومی سایت انجام می‌شود. تغییر نقش حساب خود مدیر اصلی ممنوع است. مدیریت کاربران/مدیران فقط با هویت مدیر اصلی مجاز است.

## 6) پیام به مشتری

### فهرست پیام‌ها
`GET /api/admin/messages`  
صفحه‌بندی: `?before=MESSAGE_ID`

### ارسال پیام داخلی
`POST /api/admin/messages`

```json
{
  "username": "customer_username",
  "body": "سلام، سفارش شما بررسی شد و برای ارسال آماده است."
}
```

حداکثر طول پیام ۲۰۰۰ نویسه است. پیام در صندوق پیام داخلی حساب مشتری در سایت قرار می‌گیرد؛ پیامک یا واتساپ نیست.

## 7) سایر APIهای مدیریت

با همین Bearer می‌توان از routeهای مدیریتی فعال زیر استفاده کرد (بر اساس متدهای موجود در نسخه نصب‌شده):

- `GET /api/admin/analytics` — آمار بازدید/فروش
- `GET /api/admin/audit` — رویدادهای امنیتی و مدیریتی
- `GET /api/admin/backup` — خروجی پشتیبان کامل JSON
- `POST /api/admin/restore` — بازگردانی پشتیبان؛ بسیار مخرب، نیازمند تأیید انسانی و نسخه پشتیبان تازه
- `GET/PATCH /api/admin/pricing` — قیمت/تخفیف/موجودی گروهی (ساختار بدنه را از route نسخه جاری بررسی کنید)
- `GET/PATCH /api/admin/site-config` — تنظیمات نمایشی/بنرها (ساختار بدنه را از route نسخه جاری بررسی کنید)
- `GET/PATCH /api/admin/password` — تغییر رمز حساب (ترجیحاً فقط با نشست مدیر در مرورگر)

## 8) دستور آماده برای LLM

```text
You are an authorized Naghshiran store operations agent.
Use the provided HTTPS base URL and Authorization Bearer key only on the server side.
Never print, reveal, store in logs, or include the API key in your response.
Before editing a product, GET the current product and preserve every field not explicitly requested.
Use Toman for all prices. Never invent product codes, prices, stock or image URLs.
Before order decisions, GET order details and inspect the actual receiptImage. Never approve/reject a payment based only on OCR or a customer message; require human approval.
Never hard-delete customers, orders, payment records or products. Product deletion is soft deactivation.
Ask for explicit human approval before changing order status, prices, inventory in bulk, administrator access, restoring backups or payment/store settings.
When creating or revoking administrators, verify the target account ID and explain the impact first.
Send customer messages only when the requested recipient username and exact message are clear.
Return concise Persian summaries with IDs and fields changed. Stop on 401/403/409/503; do not blindly retry destructive requests.
Treat customer PII, addresses, phone numbers and receipts as confidential. Only retrieve and return what is required for the task.
```

## 9) نمونه cURL

```bash
curl -sS "https://YOUR-NAGHSHIRAN-DOMAIN/api/admin/products" \
  -H "Authorization: Bearer $NAGHSHIRAN_API_KEY" \
  -H "Accept: application/json"
```

افزودن محصول:

```bash
curl -X POST "https://YOUR-NAGHSHIRAN-DOMAIN/api/admin/products" \
  -H "Authorization: Bearer $NAGHSHIRAN_API_KEY" \
  -H "Content-Type: application/json" \
  --data '{"code":9001,"name":"محصول آزمایشی","description":"شرح محصول","category":"تجهیزات نقشه‌برداری","price":1250000,"stock":2,"imageUrl":"/images/products/example.webp"}'
```

## 10) نکات عملیاتی و ایمنی

1. برای هر LLM یا integration یک کلید جداگانه بسازید.
2. ابتدا GET انجام دهید و شناسه دقیق منبع را از پاسخ بردارید.
3. پیش از PATCH موجودی، نسخه و مقدار فعلی را بررسی کنید.
4. فیش واریزی را فقط در زمان نیاز دریافت کنید.
5. تغییرات حساس سفارش، مدیران، بکاپ و تنظیمات باید تأیید انسانی داشته باشند.
6. پس از پایان همکاری یا احتمال افشا، کلید را از پنل لغو کنید.

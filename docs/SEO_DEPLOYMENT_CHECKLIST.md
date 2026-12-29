# چک‌لیست انتشار و بررسی سئوی نقشیران

این موارد به تنظیمات حساب‌ها و داده‌های محیط عملیاتی وابسته‌اند و عمداً داخل کد یا فایل عمومی مخزن قرار نگرفته‌اند.

## پیش از انتشار

1. در Cloudflare Dashboard وارد Workers & Pages → `naghshiran` → Settings → Variables and Secrets شوید و در بخش Production یک Secret با نام `STORE_CARD_NUMBER` بسازید. مقدار باید شماره کارت ۱۶ رقمی فعلی فروشگاه باشد. این مقدار را در GitHub، کد مرورگر یا پیام عمومی قرار ندهید. روش جایگزین از ریشه پروژه:
   ```bash
   npx wrangler secret put STORE_CARD_NUMBER
   ```
   اگر این Secret تنظیم نشده باشد، API اطلاعات پرداخت پس از ورود پاسخ 503 می‌دهد و شماره کارت نمایش داده نمی‌شود.

2. پس از Merge، migration اصلاح نام محصولات ۱۳ و ۱۷ را روی D1 واقعی اجرا کنید:
   ```bash
   npm run db:push
   ```
   این فرمان به Wrangler واردشده به حساب Cloudflare نیاز دارد و migration جدید به‌صورت idempotent فقط عبارت‌های قدیمی را جایگزین می‌کند. اجرای CI یا Merge به‌تنهایی داده‌های D1 عملیاتی را تغییر نمی‌دهد.

3. در Cloudflare Dashboard، اتصال GitHub مربوط به Workers Builds را برای مخزن `Akhavanatom44/Naghshiran` بررسی و در صورت نیاز دوباره مجاز کنید. تا زمانی که این اتصال معتبر نباشد، وضعیت ساخت Preview/Deployment مستقل از موفقیت تست‌های GitHub Actions ممکن است خطا بدهد.

4. در تنظیمات Zone دامنه، Rocket Loader را خاموش نگه دارید تا اسکریپت‌های hydration برنامه Next.js دست‌کاری نشوند.

## پس از انتشار

- `https://naghshiran.kdns.fr/robots.txt` باید بدون خطای 5xx باز شود، مسیر `/api/product-images/` را Allow و بقیه API را Disallow کند و خط Host نداشته باشد.
- `https://naghshiran.kdns.fr/sitemap.xml` باید صفحه اصلی، صفحات ثابت عمومی، دسته‌بندی‌های فعال D1 و محصولات فعال را فهرست کند.
- در View Source صفحه اصلی، یک H1 قابل مشاهده، title، description و canonical صفحه اصلی را بررسی کنید.
- در View Source یک محصول و یک دسته‌بندی، title، description و canonical مختص همان URL را بررسی کنید.
- یک محصول موجود را در Rich Results Test بررسی کنید و خطاهای واقعی Product/Breadcrumb را رفع کنید.
- یک URL محصول نامعتبر را بررسی کنید؛ باید HTTP 404 واقعی برگرداند، نه صفحه خانه با کد 200.
- برای عکس آپلودی جدید، درخواست `?size=small` باید WebP کوچک و درخواست `?size=large` باید WebP بزرگ‌تر برگرداند.
- در Google Search Console مالکیت دامنه را تأیید و `/sitemap.xml` را ثبت کنید. تأیید مالکیت و ارسال سایت‌مپ باید از حساب مالک انجام شود.
- هزینه و زمان ارسال به‌صورت ثابت در سایت وعده داده نشده‌اند؛ فروشگاه باید آن‌ها را متناسب با مقصد و نوع کالا پیش از تأیید نهایی سفارش اعلام کند.

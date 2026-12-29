# پنل مدیریت اَفرا — AFRA Admin Panel

پنل مدیریت فروشگاه اینترنتی با Next.js و TypeScript؛ راست‌چین و فارسی،
با تم روشن/تیره و آماده اتصال به وب‌سرویس.

![پنل مدیریت اَفرا](docs/banner.jpg)

![داشبورد پنل اَفرا](docs/dashboard.jpg)

## امکانات

- داشبورد فروش با چارت‌های تعاملی Recharts و انیمیشن ورود
- سفارش‌ها: لیست، جزئیات، استپر وضعیت، کد رهگیری و چاپ فاکتور
- محصولات: صفحه ساخت/ویرایش کامل با گالری، ویژگی، تنوع، ارسال و سئو
- دسته‌بندی، انبار و موجودی، مشتریان، کوپن و تخفیف با تقویم شمسی
- گزارش درآمد و فروش با خروجی CSV
- پشتیبانی آنلاین، اعلان‌ها، کاربران و نقش‌ها، تنظیمات و پروفایل
- جستجوی سراسری، جدول‌های قابل مرتب‌سازی، فیلتر و صفحه‌بندی
- ویرایش و حذف همه رکوردها در همه بخش‌ها
- آیکون‌های نازک تک‌رنگ Lucide و فونت لحظه

## اجرا

```bash
npm install
npm run dev
```

پنل روی http://localhost:3105 بالا می‌آید.

```bash
npm run build
npm run start
npm run lint
npm run typecheck
```

## اتصال به وب‌سرویس

فایل `.env.local` بسازید:

```env
NEXT_PUBLIC_API_URL=https://api.example.com/v1
```

با تنظیم این متغیر، پنل کالکشن‌ها را از API می‌خواند و ساخت/ویرایش/حذف را
با توکن Bearer ذخیره‌شده هنگام ورود به همان API می‌فرستد. بدون آن، داده‌ها
در مرورگر ذخیره می‌شوند و پنل کامل کار می‌کند. قرارداد اندپوینت‌ها در
`lib/services.ts` و تایپ رکوردها در `lib/types.ts` است.

| متد | مسیر | توضیح |
| --- | --- | --- |
| POST | `/auth/login` | ورود، پاسخ `{ token, user }` |
| GET | `/auth/me` | کاربر جاری |
| GET/POST | `/products` `/categories` `/orders` `/customers` `/coupons` `/notifications` `/users` `/support/tickets` | لیست و ساخت |
| GET/PUT/PATCH/DELETE | `/{resource}/{id}` | خواندن، ویرایش و حذف رکورد |
| GET/POST | `/support/tickets/{id}/messages` | پیام‌های پشتیبانی |
| GET | `/dashboard?range=14d` · `/reports?range=month` | آمار و گزارش |
| GET/PUT | `/settings` · `/profile` | تنظیمات و پروفایل |
| POST | `/uploads` | آپلود تصویر، پاسخ `{ url }` |

## ساختار پروژه

```
app/          صفحه‌ها (App Router)
components/   کامپوننت‌های مشترک: پوسته، چارت، کنترل‌ها، فرم محصول
lib/          تایپ‌ها، کلاینت API، سرویس‌ها، استور و داده آغازین
public/       لوگو، فاوآیکون و فونت
```

## مجوز

MIT — Mohammad Reza Hosseini

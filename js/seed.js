/* SAFAR — seeded catalogue. This module is the data source the static demo falls
   back to when window.API_BASE is empty. The Express API serves the same shapes. */
window.SAFAR_SEED = (function () {
  const site = {
    brand: "SAFAR",
    brandFa: "سفر",
    tagline: "PERSIAN SOUVENIRS",
    taglineFa: "طعم اصالت ایران",
    phone: "021-91006784",
    phoneFa: "۰۲۱-۹۱۰۰۶۷۸۴",
    email: "hello@safar-shop.ir",
    address: "تهران، خیابان ولیعصر، بالاتر از پارک ساعی، پلاک ۱۲۴",
    hours: "شنبه تا پنجشنبه، ۱۰:۰۰ تا ۲۱:۰۰",
    shippingNote: "ارسال رایگان برای سفارش‌های بالای ۲ میلیون تومان",
    currency: "تومان",
    socials: [
      { key: "instagram", label: "اینستاگرام", url: "https://instagram.com" },
      { key: "telegram", label: "تلگرام", url: "https://telegram.org" },
      { key: "whatsapp", label: "واتساپ", url: "https://whatsapp.com" },
      { key: "x", label: "ایکس", url: "https://x.com" }
    ],
    nav: [
      { label: "صفحه اصلی", href: "index.html", active: true },
      { label: "محبوب‌ها", href: "shop.html?sort=popular" },
      { label: "سوغات شهرها", href: "shop.html?group=city" },
      { label: "صنایع دستی", href: "shop.html?category=handicrafts" },
      { label: "فرش و گلیم", href: "shop.html?category=carpet" },
      { label: "خوراکی و نوشیدنی", href: "shop.html?category=tea-coffee" },
      { label: "هدایا", href: "shop.html?category=gifts" },
      { label: "زیبایی و سلامت", href: "shop.html?category=beauty" },
      { label: "تازه‌ها", href: "shop.html?sort=newest" }
    ],
    trust: [
      { icon: "shield", title: "ضمانت اصالت کالا", text: "همه محصولات با گواهی اصالت" },
      { icon: "truck", title: "ارسال سریع", text: "تهران ۲۴ ساعته، شهرستان ۴۸ ساعته" },
      { icon: "box", title: "بسته‌بندی هدیه", text: "بسته‌بندی رایگان برای هدیه" },
      { icon: "card", title: "پرداخت امن", text: "درگاه بانکی و پرداخت در محل" }
    ],
    footer: [
      { title: "دسترسی سریع", links: [ {label:"صفحه اصلی",href:"index.html"}, {label:"درباره ما",href:"about.html"}, {label:"محصولات",href:"shop.html"}, {label:"سوغات شهرها",href:"shop.html?group=city"}, {label:"تماس با ما",href:"contact.html"} ] },
      { title: "خدمات مشتریان", links: [ {label:"بسته‌بندی و ارسال",href:"about.html#shipping"}, {label:"گارانتی و بازگشت کالا",href:"about.html#returns"}, {label:"سوالات متداول",href:"about.html#faq"}, {label:"پیگیری سفارش",href:"order.html"} ] },
      { title: "راهنمای خرید", links: [ {label:"ثبت سفارش",href:"cart.html"}, {label:"روش‌های پرداخت",href:"about.html#payment"}, {label:"شرایط و قوانین",href:"about.html#terms"}, {label:"حریم خصوصی",href:"about.html#privacy"} ] }
    ]
  };

  const heroSlides = [
    { id: "h1", title: "سوغات اصل ایرانی", subtitle: "یک تکه از فرهنگ و طعم ایران", text: "لوازم سوغات خراسان، صنایع دستی و هدایا از سراسر ایران، با ضمانت اصالت و بسته‌بندی هدیه.", cta: "مشاهده محصولات", href: "shop.html", image: "img/samovar-1.jpg", align: "right" },
    { id: "h2", title: "فرش و گلیم دستباف", subtitle: "نقش‌هایی که از خانه‌ها می‌آیند", text: "گلیم و فرش دستباف تبریز، کاشان و شیراز؛ هر تکه با شناسنامه و گواهی اصالت.", cta: "دیدن فرش و گلیم", href: "shop.html?category=carpet", image: "img/rug-2.jpg", align: "right" },
    { id: "h3", title: "سوغات شهرهای ایران", subtitle: "از تبریز تا اصفهان و شیراز", text: "سبدهای سوغات شهربه‌شهر؛ آنچه از هر شهر باید در چمدان برگردد.", cta: "سوغات شهرها", href: "shop.html?group=city", image: "img/mosque.jpg", align: "right" }
  ];

  const categories = [
    { slug: "saffron", name: "زعفران", group: "primary", order: 1, image: "img/saffron-threads.jpg" },
    { slug: "nuts", name: "پسته و آجیل", group: "primary", order: 2, image: "img/pistachio.jpg" },
    { slug: "sweets", name: "شیرینی و شکلات", group: "primary", order: 3, image: "img/baklava-1.jpg" },
    { slug: "handicrafts", name: "صنایع دستی", group: "primary", order: 4, image: "img/wooden-box.jpg" },
    { slug: "carpet", name: "فرش و گلیم", group: "primary", order: 5, image: "img/rug-1.jpg" },
    { slug: "tea-coffee", name: "چای و قهوه", group: "primary", order: 6, image: "img/tea-glass.jpg" },
    { slug: "honey", name: "عسل و فرآورده‌ها", group: "primary", order: 7, image: "img/honey.jpg" },
    { slug: "gifts", name: "سبد و هدایا", group: "primary", order: 8, image: "img/cookies.jpg" },
    { slug: "saffron", name: "زعفران", group: "popular", order: 1, image: "img/saffron-jar.jpg" },
    { slug: "nuts", name: "آجیل و خشکبار", group: "popular", order: 2, image: "img/dried-fruit.jpg" },
    { slug: "sweets", name: "شیرینی سنتی", group: "popular", order: 3, image: "img/brittle.jpg" },
    { slug: "handicrafts", name: "صنایع دستی", group: "popular", order: 4, image: "img/wooden-box.jpg" },
    { slug: "carpet", name: "فرش و گلیم", group: "popular", order: 5, image: "img/textile.jpg" },
    { slug: "gifts", name: "هدایا و بسته‌بندی", group: "popular", order: 6, image: "img/cookies.jpg" },
    { slug: "tea-coffee", name: "چای و قهوه", group: "popular", order: 7, image: "img/coffee-beans.jpg" },
    { slug: "honey", name: "عسل و فرآورده‌ها", group: "popular", order: 8, image: "img/honey.jpg" }
  ];

  const banners = [
    { key: "city", title: "سوغات شهرهای ایران", subtitle: "از تبریز تا اصفهان، هدیه‌ای از هر شهر", cta: "مشاهده شهرها", href: "shop.html?group=city", image: "img/dome-sunset.jpg", theme: "dark" },
    { key: "gift", title: "بج‌های هدیه", subtitle: "انتخابی خاص برای عزیزانتان", cta: "مشاهده هدایا", href: "shop.html?category=gifts", image: "img/cookies.jpg", theme: "cream" },
    { key: "saffron", title: "زعفران ایرانی", subtitle: "طلای سرخ ایران", cta: "خرید زعفران", href: "shop.html?category=saffron", image: "img/saffron-flowers.jpg", theme: "saffron" },
    { key: "wide", title: "سوغات، هدیه‌ای از ایران", subtitle: "برای کسانی که به اصالت و زیبایی ایران اهمیت می‌دهند", cta: "خرید سوغات", href: "shop.html", image: "img/samovar-2.jpg", theme: "wide" }
  ];

  const branches = [
    { id: "thr", city: "تهران", name: "شعبه ولیعصر", address: "خیابان ولیعصر، بالاتر از پارک ساعی، پلاک ۱۲۴", phone: "021-91006784", hours: "شنبه تا پنجشنبه، ۱۰:۰۰ تا ۲۱:۰۰", map: "https://maps.google.com/?q=Valiasr+Street+Tehran" },
    { id: "isf", city: "اصفهان", name: "شعبه نقش جهان", address: "میدان نقش جهان، بازار قیصریه، سرای گنجینه، حجره ۲۲", phone: "031-32224567", hours: "همه روزه، ۰۹:۰۰ تا ۲۰:۰۰", map: "https://maps.google.com/?q=Naqsh-e+Jahan+Square+Isfahan" },
    { id: "shz", city: "شیراز", name: "شعبه زند", address: "خیابان زند، نبش چهارراه مشیر، مجتمع آرام، طبقه همکف", phone: "071-32334567", hours: "همه روزه، ۱۰:۰۰ تا ۲۲:۰۰", map: "https://maps.google.com/?q=Zand+Street+Shiraz" },
    { id: "mhd", city: "مشهد", name: "شعبه بازار رضا", address: "خیابان امام رضا، بازار رضا، ضلع شرقی، پلاک ۴۸", phone: "051-38554567", hours: "همه روزه، ۰۸:۰۰ تا ۲۲:۰۰", map: "https://maps.google.com/?q=Bazaar+Reza+Mashhad" }
  ];

  const reviews = [
    { id: "r1", name: "نگار محمدی", city: "تهران", rating: 5, date: "1404-09-12", text: "بسته سوغات تبریز رو برای همکارام گرفتم، بسته‌بندی خیلی تمیز بود و همه تعریف کردن." },
    { id: "r2", name: "سعید رحیمی", city: "شیراز", rating: 5, date: "1404-09-03", text: "زعفران سرگل واقعاً باکیفیته، رنگ و عطرش با زعفران بازار فرق داره. سفارش دوممه." },
    { id: "r3", name: "مریم کاظمی", city: "اصفهان", rating: 4, date: "1404-08-28", text: "گلیم دقیقاً مثل عکس بود. ارسال یک روز دیرتر رسید ولی ارزشش رو داشت." },
    { id: "r4", name: "امیر توکلی", city: "مشهد", rating: 5, date: "1404-08-19", text: "قلمزنی روی مس رو برای پدرم گرفتم؛ کار دست واقعیه و کیفیتش عالیه." }
  ];

  return { site, heroSlides, categories, banners, branches, reviews, products: [
 {
  'slug': 'zafaran-sargol-ghaenat',
  'name': 'زعفران سرگل قائنات',
  'subtitle': '۲ گرم، رشته‌های درجه یک',
  'category': 'saffron',
  'price': 850000,
  'oldPrice': 1000000,
  'rating': 4.8,
  'reviewCount': 214,
  'image': 'img/saffron-threads.jpg',
  'origin': 'قائنات، خراسان جنوبی',
  'weight': '۲ گرم',
  'stock': 42,
  'featured': true,
  'sold': 860,
  'description': 'سرگل قائنات با رشته‌های بلند و رنگ‌دهی بالا؛ در بسته‌بندی مهر و موم‌شده و با گواهی اصالت. برای پلوی مهمانی و هدیه مناسب است.',
  'tags': [
   'پرفروش',
   'هدیه'
  ]
 },
 {
  'slug': 'peste-akbari',
  'name': 'پسته خام اکبری',
  'subtitle': '۵۰۰ گرم، مغز سبز درشت',
  'category': 'nuts',
  'price': 1450000,
  'oldPrice': 1800000,
  'rating': 4.7,
  'reviewCount': 168,
  'image': 'img/pistachio.jpg',
  'origin': 'رفسنجان، کرمان',
  'weight': '۵۰۰ گرم',
  'stock': 30,
  'featured': true,
  'sold': 540,
  'description': 'پسته اکبری تازه، شورنشده و با مغز سبز درشت. تازه‌بو داده شده در همان هفته ارسال.',
  'tags': [
   'تازه',
   'آجیل'
  ]
 },
 {
  'slug': 'box-tabriz',
  'name': 'بسته سوغات تبریز',
  'subtitle': '۱٫۲ کیلوگرم، آجیل و شیرینی',
  'category': 'gifts',
  'price': 1280000,
  'oldPrice': 1500000,
  'rating': 4.9,
  'reviewCount': 96,
  'image': 'img/dried-fruit.jpg',
  'origin': 'تبریز، آذربایجان شرقی',
  'weight': '۱٫۲ کیلوگرم',
  'stock': 18,
  'featured': true,
  'sold': 320,
  'description': 'سبد سوغات تبریز شامل آجیل تازه، شیرینی سنتی و نقل؛ در جعبه چوبی با روبان و کارت تبریک.',
  'tags': [
   'سوغات شهر',
   'هدیه'
  ]
 },
 {
  'slug': 'asal-kuhistan',
  'name': 'عسل طبیعی کوهستان',
  'subtitle': '۹۰۰ گرم، سبلان',
  'category': 'honey',
  'price': 980000,
  'oldPrice': 1100000,
  'rating': 4.6,
  'reviewCount': 142,
  'image': 'img/honey.jpg',
  'origin': 'دامنه سبلان، اردبیل',
  'weight': '۹۰۰ گرم',
  'stock': 24,
  'featured': true,
  'sold': 410,
  'description': 'عسل کوهستانی سبلان، بدون شکر افزوده و با ساکارز زیر ۲ درصد. شیشه دهان‌گشاد با درپوش چوبی.',
  'tags': [
   'طبیعی',
   'صبحانه'
  ]
 },
 {
  'slug': 'qalamzani-mes',
  'name': 'قلمزنی روی مس',
  'subtitle': 'گلدان دست‌ساز، ارتفاع ۲۵ سانتی‌متر',
  'category': 'handicrafts',
  'price': 3400000,
  'oldPrice': null,
  'rating': 4.9,
  'reviewCount': 58,
  'image': 'img/samovar-3.jpg',
  'origin': 'اصفهان',
  'weight': '۲۵ سانتی‌متر',
  'stock': 6,
  'featured': true,
  'sold': 74,
  'description': 'گلدان مسی با قلم‌زنی دستی استادکار اصفهانی؛ نقش اسلیمی و کتیبه. هر قطعه یکتاست و امضای هنرمند را دارد.',
  'tags': [
   'دست‌ساز',
   'یکتا'
  ]
 },
 {
  'slug': 'glim-dastbaf',
  'name': 'گلیم دستباف',
  'subtitle': '۱۲۰×۸۰ سانتی‌متر، نقشه شیراز',
  'category': 'carpet',
  'price': 12500000,
  'oldPrice': 14000000,
  'rating': 5.0,
  'reviewCount': 31,
  'image': 'img/rug-2.jpg',
  'origin': 'شیراز، فارس',
  'weight': '۱۲۰×۸۰ سانتی‌متر',
  'stock': 3,
  'featured': true,
  'sold': 22,
  'description': 'گلیم دستباف پشمی با رنگ‌های گیاهی؛ بافت ایل قشقایی با شناسنامه و گواهی اصالت.',
  'tags': [
   'دست‌باف',
   'فرش'
  ]
 },
 {
  'slug': 'nabat-zafarani',
  'name': 'نبات زعفرانی اصفهان',
  'subtitle': '۵۰۰ گرم، خلالی',
  'category': 'sweets',
  'price': 320000,
  'oldPrice': 360000,
  'rating': 4.5,
  'reviewCount': 187,
  'image': 'img/candy.jpg',
  'origin': 'اصفهان',
  'weight': '۵۰۰ گرم',
  'stock': 50,
  'featured': false,
  'sold': 610,
  'description': 'نبات خلالی زعفرانی، مناسب برای چای و پذیرایی. در قوطی مقوایی مهرشده.',
  'tags': [
   'پذیرایی'
  ]
 },
 {
  'slug': 'chai-lahijan',
  'name': 'چای سیاه لاهیجان',
  'subtitle': '۲۵۰ گرم، قلم درجه یک',
  'category': 'tea-coffee',
  'price': 420000,
  'oldPrice': null,
  'rating': 4.7,
  'reviewCount': 233,
  'image': 'img/tea-glass.jpg',
  'origin': 'لاهیجان، گیلان',
  'weight': '۲۵۰ گرم',
  'stock': 60,
  'featured': false,
  'sold': 730,
  'description': 'چای قلم لاهیجان با عطر و رنگ اصیل؛ برداشت بهاره و خشک‌شده سنتی.',
  'tags': [
   'صبحانه',
   'ایرانی'
  ]
 },
 {
  'slug': 'ajil-shirin',
  'name': 'آجیل شیرین مخصوص',
  'subtitle': '۵۰۰ گرم، مخلوط هفت‌قلم',
  'category': 'nuts',
  'price': 1150000,
  'oldPrice': 1400000,
  'rating': 4.6,
  'reviewCount': 151,
  'image': 'img/nuts-mix.jpg',
  'origin': 'تهران',
  'weight': '۵۰۰ گرم',
  'stock': 40,
  'featured': false,
  'sold': 480,
  'description': 'مخلوط آجیل شیرین شامل بادام، پسته، فندق و میوه خشک؛ تازه و بدون افزودنی.',
  'tags': [
   'آجیل'
  ]
 },
 {
  'slug': 'gaz-isfahan',
  'name': 'گز اصفهان اصل',
  'subtitle': '۴۵۰ گرم، مغز پسته',
  'category': 'sweets',
  'price': 560000,
  'oldPrice': null,
  'rating': 4.8,
  'reviewCount': 274,
  'image': 'img/baklava-1.jpg',
  'origin': 'اصفهان',
  'weight': '۴۵۰ گرم',
  'stock': 35,
  'featured': false,
  'sold': 690,
  'description': 'گز اصفهان با شیره گز و مغز پسته؛ در جعبه هدیه با روبان.',
  'tags': [
   'شیرینی سنتی',
   'هدیه'
  ]
 },
 {
  'slug': 'qahve-turk',
  'name': 'قهوه ترک عربی',
  'subtitle': '۲۵۰ گرم، آسیاب‌شده',
  'category': 'tea-coffee',
  'price': 380000,
  'oldPrice': null,
  'rating': 4.4,
  'reviewCount': 89,
  'image': 'img/coffee-beans.jpg',
  'origin': 'تهران',
  'weight': '۲۵۰ گرم',
  'stock': 44,
  'featured': false,
  'sold': 260,
  'description': 'قهوه ترک با رُست متوسط و آسیاب ریز؛ مناسب قهوه‌جوش و ماکا.',
  'tags': [
   'قهوه'
  ]
 },
 {
  'slug': 'quri-mesi',
  'name': 'قوری مسی دست‌ساز',
  'subtitle': '۱٫۵ لیتر، چکش‌کاری',
  'category': 'handicrafts',
  'price': 4200000,
  'oldPrice': 4700000,
  'rating': 4.8,
  'reviewCount': 44,
  'image': 'img/samovar-4.jpg',
  'origin': 'زنجان',
  'weight': '۱٫۵ لیتر',
  'stock': 8,
  'featured': false,
  'sold': 58,
  'description': 'قوری مسی چکش‌کاری‌شده زنجان با دسته چوبی؛ مناسب چای و دمنوش.',
  'tags': [
   'دست‌ساز'
  ]
 },
 {
  'slug': 'zafaran-negin',
  'name': 'زعفران نگین خراسان',
  'subtitle': '۴ گرم، سرگل ممتاز',
  'category': 'saffron',
  'price': 1600000,
  'oldPrice': null,
  'rating': 4.9,
  'reviewCount': 118,
  'image': 'img/saffron-jar.jpg',
  'origin': 'تربت حیدریه، خراسان رضوی',
  'weight': '۴ گرم',
  'stock': 22,
  'featured': false,
  'sold': 300,
  'description': 'زعفران نگین با رشته‌های ضخیم و کلاله سرخ؛ در شیشه درب‌دار.',
  'tags': [
   'ممتاز',
   'هدیه'
  ]
 },
 {
  'slug': 'termeh-yazd',
  'name': 'ترمه ابریشم یزد',
  'subtitle': '۱٫۵ متر، طرح بته‌جقه',
  'category': 'carpet',
  'price': 2900000,
  'oldPrice': 3500000,
  'rating': 4.7,
  'reviewCount': 52,
  'image': 'img/textile.jpg',
  'origin': 'یزد',
  'weight': '۱٫۵ متر',
  'stock': 9,
  'featured': false,
  'sold': 84,
  'description': 'ترمه دستباف یزد با طرح بته‌جقه و رنگ‌بندی گیاهی؛ مناسب رومیزی و هدیه.',
  'tags': [
   'دست‌باف'
  ]
 },
 {
  'slug': 'box-nowruz',
  'name': 'بسته هدیه نوروزی',
  'subtitle': 'ست کامل، ۷ قلم',
  'category': 'gifts',
  'price': 2250000,
  'oldPrice': null,
  'rating': 4.9,
  'reviewCount': 63,
  'image': 'img/gift-boxes.jpg',
  'origin': 'تهران',
  'weight': 'ست ۷ قلمی',
  'stock': 14,
  'featured': false,
  'sold': 120,
  'description': 'ست نوروزی شامل زعفران، آجیل، شیرینی، نبات و کارت تبریک دست‌نویس؛ در جعبه چوبی.',
  'tags': [
   'نوروزی',
   'هدیه'
  ]
 },
 {
  'slug': 'khatam-shiraz',
  'name': 'جعبه خاتم‌کاری شیراز',
  'subtitle': '۲۰×۱۵ سانتی‌متر',
  'category': 'handicrafts',
  'price': 5600000,
  'oldPrice': null,
  'rating': 5.0,
  'reviewCount': 19,
  'image': 'img/wooden-box.jpg',
  'origin': 'شیراز',
  'weight': '۲۰×۱۵ سانتی‌متر',
  'stock': 4,
  'featured': false,
  'sold': 26,
  'description': 'جعبه خاتم شیراز با نقش شش‌پر؛ بدنه چوب گردو و آستر مخمل.',
  'tags': [
   'خاتم',
   'یکتا'
  ]
 },
 {
  'slug': 'khorma-bam',
  'name': 'خرمای مضافتی بم',
  'subtitle': '۱ کیلوگرم، درجه یک',
  'category': 'nuts',
  'price': 290000,
  'oldPrice': null,
  'rating': 4.5,
  'reviewCount': 203,
  'image': 'img/dates.jpg',
  'origin': 'بم، کرمان',
  'weight': '۱ کیلوگرم',
  'stock': 55,
  'featured': false,
  'sold': 540,
  'description': 'خرمای مضافتی بم، نرم و شکلاتی؛ برداشت تازه فصل.',
  'tags': [
   'خرما'
  ]
 },
 {
  'slug': 'sohan-qom',
  'name': 'سوهان قم',
  'subtitle': '۵۰۰ گرم، زعفرانی',
  'category': 'sweets',
  'price': 480000,
  'oldPrice': 540000,
  'rating': 4.7,
  'reviewCount': 158,
  'image': 'img/brittle.jpg',
  'origin': 'قم',
  'weight': '۵۰۰ گرم',
  'stock': 38,
  'featured': false,
  'sold': 430,
  'description': 'سوهان قم با پسته و زعفران؛ بسته‌بندی مقوایی محافظ.',
  'tags': [
   'شیرینی سنتی'
  ]
 }
] };
})();

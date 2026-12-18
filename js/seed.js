/* SAFAR — بيانات المتجر. هذه الوحدة هي المصدر الذي يعود إليه الموقع الثابت
   عندما يكون window.API_BASE فارغًا، ويستخدمها الخادم نفسه في زراعة قاعدة البيانات. */
window.SAFAR_SEED = (function () {
  const site = {
    brand: "SAFAR",
    brandAr: "سفر",
    tagline: "PERSIAN SOUVENIRS",
    taglineAr: "طعم الأصالة الإيرانية",
    phone: "021-91006784",
    email: "hello@safar-shop.ir",
    address: "طهران، شارع ولي عصر، بعد حديقة ساعي، مبنى رقم 124",
    hours: "السبت إلى الخميس، 10:00 حتى 21:00",
    shippingNote: "توصيل مجاني للطلبات التي تتجاوز 2 مليون تومان",
    currency: "تومان",
    socials: [
      { key: "instagram", label: "إنستغرام", url: "https://instagram.com" },
      { key: "telegram", label: "تلغرام", url: "https://telegram.org" },
      { key: "whatsapp", label: "واتساب", url: "https://whatsapp.com" },
      { key: "x", label: "إكس", url: "https://x.com" }
    ],
    nav: [
      { label: "الرئيسية", href: "index.html", active: true },
      { label: "الأكثر رواجًا", href: "shop.html?sort=popular" },
      { label: "تذكارات المدن", href: "shop.html?group=city" },
      { label: "الحرف اليدوية", href: "shop.html?category=handicrafts" },
      { label: "السجاد والكليم", href: "shop.html?category=carpet" },
      { label: "المأكولات والمشروبات", href: "shop.html?category=tea-coffee" },
      { label: "الهدايا", href: "shop.html?category=gifts" },
      { label: "الجمال والصحة", href: "shop.html?category=beauty" },
      { label: "وصل حديثًا", href: "shop.html?sort=newest" }
    ],
    trust: [
      { icon: "shield", title: "ضمان الأصالة", text: "كل منتج بشهادة أصالة" },
      { icon: "truck", title: "توصيل سريع", text: "طهران خلال 24 ساعة، والمحافظات خلال 48 ساعة" },
      { icon: "box", title: "تغليف هدايا", text: "تغليف مجاني لكل طلب هدية" },
      { icon: "card", title: "دفع آمن", text: "بوابة بنكية أو الدفع عند الاستلام" }
    ],
    footer: [
      { title: "روابط سريعة", links: [ {label:"الرئيسية",href:"index.html"}, {label:"من نحن",href:"about.html"}, {label:"المنتجات",href:"shop.html"}, {label:"تذكارات المدن",href:"shop.html?group=city"}, {label:"اتصل بنا",href:"contact.html"} ] },
      { title: "خدمة العملاء", links: [ {label:"التغليف والتوصيل",href:"about.html#shipping"}, {label:"الضمان والإرجاع",href:"about.html#returns"}, {label:"الأسئلة الشائعة",href:"about.html#faq"}, {label:"تتبّع الطلب",href:"order.html"} ] },
      { title: "دليل الشراء", links: [ {label:"إتمام الطلب",href:"cart.html"}, {label:"طرق الدفع",href:"about.html#payment"}, {label:"الشروط والأحكام",href:"about.html#terms"}, {label:"سياسة الخصوصية",href:"about.html#privacy"} ] }
    ]
  };

  const heroSlides = [
    { id: "h1", title: "تذكارات إيرانية أصيلة", subtitle: "قطعة من الثقافة والمذاق الإيراني", text: "تذكارات خراسان والحرف اليدوية والهدايا من كل أنحاء إيران، بضمان الأصالة وتغليف هدية.", cta: "تصفّح المنتجات", href: "shop.html", image: "img/samovar-1.jpg", align: "right" },
    { id: "h2", title: "السجاد والكليم اليدوي", subtitle: "نقوش تخرج من بيوت إيران", text: "كليم وسجاد يدوي من تبريز وكاشان وشيراز، كل قطعة ببطاقة تعريف وشهادة أصالة.", cta: "شاهد السجاد والكليم", href: "shop.html?category=carpet", image: "img/rug-2.jpg", align: "right" },
    { id: "h3", title: "تذكارات مدن إيران", subtitle: "من تبريز إلى أصفهان وشيراز", text: "سلة تذكارات من كل مدينة؛ ما يستحق أن يعود معك في الحقيبة.", cta: "تذكارات المدن", href: "shop.html?group=city", image: "img/mosque.jpg", align: "right" }
  ];

  const categories = [
    { slug: "saffron", name: "الزعفران", group: "primary", order: 1, image: "img/saffron-threads.jpg" },
    { slug: "nuts", name: "الفستق والمكسرات", group: "primary", order: 2, image: "img/pistachio.jpg" },
    { slug: "sweets", name: "الحلويات والشوكولاتة", group: "primary", order: 3, image: "img/baklava-1.jpg" },
    { slug: "handicrafts", name: "الحرف اليدوية", group: "primary", order: 4, image: "img/wooden-box.jpg" },
    { slug: "carpet", name: "السجاد والكليم", group: "primary", order: 5, image: "img/rug-1.jpg" },
    { slug: "tea-coffee", name: "الشاي والقهوة", group: "primary", order: 6, image: "img/tea-glass.jpg" },
    { slug: "honey", name: "العسل ومنتجاته", group: "primary", order: 7, image: "img/honey.jpg" },
    { slug: "gifts", name: "السلال والهدايا", group: "primary", order: 8, image: "img/cookies.jpg" },
    { slug: "saffron", name: "الزعفران", group: "popular", order: 1, image: "img/saffron-jar.jpg" },
    { slug: "nuts", name: "المكسرات والفواكه المجففة", group: "popular", order: 2, image: "img/dried-fruit.jpg" },
    { slug: "sweets", name: "الحلويات التقليدية", group: "popular", order: 3, image: "img/brittle.jpg" },
    { slug: "handicrafts", name: "الحرف اليدوية", group: "popular", order: 4, image: "img/wooden-box.jpg" },
    { slug: "carpet", name: "السجاد والكليم", group: "popular", order: 5, image: "img/textile.jpg" },
    { slug: "gifts", name: "الهدايا والتغليف", group: "popular", order: 6, image: "img/cookies.jpg" },
    { slug: "tea-coffee", name: "الشاي والقهوة", group: "popular", order: 7, image: "img/coffee-beans.jpg" },
    { slug: "honey", name: "العسل ومنتجاته", group: "popular", order: 8, image: "img/honey.jpg" }
  ];

  const banners = [
    { key: "city", title: "تذكارات مدن إيران", subtitle: "من تبريز إلى أصفهان، هدية من كل مدينة", cta: "شاهد المدن", href: "shop.html?group=city", image: "img/dome-sunset.jpg", theme: "dark" },
    { key: "gift", title: "علب الهدايا", subtitle: "اختيار خاص لمن تحب", cta: "شاهد الهدايا", href: "shop.html?category=gifts", image: "img/cookies.jpg", theme: "cream" },
    { key: "saffron", title: "الزعفران الإيراني", subtitle: "ذهب إيران الأحمر", cta: "اشترِ الزعفران", href: "shop.html?category=saffron", image: "img/saffron-flowers.jpg", theme: "saffron" },
    { key: "wide", title: "تذكار… هدية من إيران", subtitle: "لمن يقدّر أصالة إيران وجمالها", cta: "اشترِ تذكارًا", href: "shop.html", image: "img/samovar-2.jpg", theme: "wide" }
  ];

  const branches = [
    { id: "thr", city: "طهران", name: "فرع ولي عصر", address: "شارع ولي عصر، بعد حديقة ساعي، مبنى رقم 124", phone: "021-91006784", hours: "السبت إلى الخميس، 10:00 حتى 21:00", map: "https://maps.google.com/?q=Valiasr+Street+Tehran" },
    { id: "isf", city: "أصفهان", name: "فرع نقش جهان", address: "ميدان نقش جهان، بازار قيصريه، سراي الخزانة، غرفة 22", phone: "031-32224567", hours: "يوميًا، 09:00 حتى 20:00", map: "https://maps.google.com/?q=Naqsh-e+Jahan+Square+Isfahan" },
    { id: "shz", city: "شيراز", name: "فرع زند", address: "شارع زند، عند تقاطع مشير، مجمع آرام، الطابق الأرضي", phone: "071-32334567", hours: "يوميًا، 10:00 حتى 22:00", map: "https://maps.google.com/?q=Zand+Street+Shiraz" },
    { id: "mhd", city: "مشهد", name: "فرع بازار رضا", address: "شارع الإمام رضا، بازار رضا، الجناح الشرقي، رقم 48", phone: "051-38554567", hours: "يوميًا، 08:00 حتى 22:00", map: "https://maps.google.com/?q=Bazaar+Reza+Mashhad" }
  ];

  const reviews = [
    { id: "r1", name: "نهاد محمدي", city: "طهران", rating: 5, date: "1447/06/12", text: "أخذت سلة تذكارات تبريز لزملائي في العمل، التغليف كان مرتبًا جدًا وأعجب الجميع." },
    { id: "r2", name: "سعيد رحيمي", city: "شيراز", rating: 5, date: "1447/06/03", text: "الزعفران ممتاز فعلًا، لونه ورائحته تختلف عن زعفران السوق. هذا طلبي الثاني." },
    { id: "r3", name: "مريم كاظمي", city: "أصفهان", rating: 4, date: "1447/05/28", text: "الكليم مطابق للصورة تمامًا. وصل التوصيل متأخرًا يومًا واحدًا لكنه يستحق الانتظار." },
    { id: "r4", name: "أمير توكلي", city: "مشهد", rating: 5, date: "1447/05/19", text: "اشتريت إناء النحاس المنقوش لوالدي؛ عمل يدوي حقيقي وجودته عالية." }
  ];

  return { site, heroSlides, categories, banners, branches, reviews, products: [
 {
  'slug': 'zafaran-sargol-ghaenat',
  'name': 'زعفران سرغل قائنات',
  'subtitle': '2 غرام، خيوط من الدرجة الأولى',
  'category': 'saffron',
  'price': 850000,
  'oldPrice': 1000000,
  'rating': 4.8,
  'reviewCount': 214,
  'image': 'img/saffron-threads.jpg',
  'origin': 'قائنات، خراسان الجنوبية',
  'weight': '2 غرام',
  'stock': 42,
  'featured': true,
  'sold': 860,
  'description': 'سرغل قائنات بخيوط طويلة وقوة صبغ عالية، في عبوة مختومة مع شهادة أصالة. مناسب لأرز المناسبات وللإهداء.',
  'tags': [
   'الأكثر مبيعًا',
   'هدية'
  ]
 },
 {
  'slug': 'peste-akbari',
  'name': 'فستق أكبري نيء',
  'subtitle': '500 غرام، حب أخضر كبير',
  'category': 'nuts',
  'price': 1450000,
  'oldPrice': 1800000,
  'rating': 4.7,
  'reviewCount': 168,
  'image': 'img/pistachio.jpg',
  'origin': 'رفسنجان، كرمان',
  'weight': '500 غرام',
  'stock': 30,
  'featured': true,
  'sold': 540,
  'description': 'فستق أكبري طازج غير مملح، بحب أخضر كبير. يُحمّص في نفس أسبوع الإرسال.',
  'tags': [
   'طازج',
   'مكسرات'
  ]
 },
 {
  'slug': 'box-tabriz',
  'name': 'سلة تذكارات تبريز',
  'subtitle': '1.2 كيلوغرام، مكسرات وحلويات',
  'category': 'gifts',
  'price': 1280000,
  'oldPrice': 1500000,
  'rating': 4.9,
  'reviewCount': 96,
  'image': 'img/dried-fruit.jpg',
  'origin': 'تبريز، أذربيجان الشرقية',
  'weight': '1.2 كيلوغرام',
  'stock': 18,
  'featured': true,
  'sold': 320,
  'description': 'سلة تذكارات تبريز تجمع المكسرات الطازجة والحلويات التقليدية والسكاكر، في صندوق خشبي بشريط وبطاقة تهنئة.',
  'tags': [
   'تذكار مدينة',
   'هدية'
  ]
 },
 {
  'slug': 'asal-kuhistan',
  'name': 'عسل جبلي طبيعي',
  'subtitle': '900 غرام، من سفوح سبلان',
  'category': 'honey',
  'price': 980000,
  'oldPrice': 1100000,
  'rating': 4.6,
  'reviewCount': 142,
  'image': 'img/honey.jpg',
  'origin': 'سفوح سبلان، أردبيل',
  'weight': '900 غرام',
  'stock': 24,
  'featured': true,
  'sold': 410,
  'description': 'عسل جبلي من سبلان بلا سكر مضاف ونسبة سكروز أقل من 2%. برطمان واسع الفتحة بغطاء خشبي.',
  'tags': [
   'طبيعي',
   'فطور'
  ]
 },
 {
  'slug': 'qalamzani-mes',
  'name': 'إناء نحاسي منقوش',
  'subtitle': 'مزهرية يدوية، ارتفاع 25 سم',
  'category': 'handicrafts',
  'price': 3400000,
  'oldPrice': null,
  'rating': 4.9,
  'reviewCount': 58,
  'image': 'img/samovar-3.jpg',
  'origin': 'أصفهان',
  'weight': '25 سم',
  'stock': 6,
  'featured': true,
  'sold': 74,
  'description': 'مزهرية من النحاس بنقش يدوي لأستاذ من أصفهان، بزخرفة إسلامية وكتابة. كل قطعة فريدة وتحمل توقيع صانعها.',
  'tags': [
   'حرفي',
   'قطعة فريدة'
  ]
 },
 {
  'slug': 'glim-dastbaf',
  'name': 'كليم يدوي',
  'subtitle': '120×80 سم، نقشة شيراز',
  'category': 'carpet',
  'price': 12500000,
  'oldPrice': 14000000,
  'rating': 5.0,
  'reviewCount': 31,
  'image': 'img/rug-2.jpg',
  'origin': 'شيراز، فارس',
  'weight': '120×80 سم',
  'stock': 3,
  'featured': true,
  'sold': 22,
  'description': 'كليم صوفي منسوج يدويًا بأصباغ نباتية، بنقشة قبيلة قشقاي، مع بطاقة تعريف وشهادة أصالة.',
  'tags': [
   'يدوي',
   'سجاد'
  ]
 },
 {
  'slug': 'nabat-zafarani',
  'name': 'نبات بالزعفران',
  'subtitle': '500 غرام، على شكل خيوط',
  'category': 'sweets',
  'price': 320000,
  'oldPrice': 360000,
  'rating': 4.5,
  'reviewCount': 187,
  'image': 'img/candy.jpg',
  'origin': 'أصفهان',
  'weight': '500 غرام',
  'stock': 50,
  'featured': false,
  'sold': 610,
  'description': 'نبات خيطي بالزعفران، يُقدّم مع الشاي والضيافة، في علبة كرتونية مختومة.',
  'tags': [
   'ضيافة'
  ]
 },
 {
  'slug': 'chai-lahijan',
  'name': 'شاي أسود لاهيجان',
  'subtitle': '250 غرام، ورق كامل من الدرجة الأولى',
  'category': 'tea-coffee',
  'price': 420000,
  'oldPrice': null,
  'rating': 4.7,
  'reviewCount': 233,
  'image': 'img/tea-glass.jpg',
  'origin': 'لاهيجان، جيلان',
  'weight': '250 غرام',
  'stock': 60,
  'featured': false,
  'sold': 730,
  'description': 'شاي لاهيجان بورق كامل برائحة ولون أصيلين، من قطاف الربيع ومجفف بالطريقة التقليدية.',
  'tags': [
   'فطور',
   'إيراني'
  ]
 },
 {
  'slug': 'ajil-shirin',
  'name': 'مكسرات محلّاة',
  'subtitle': '500 غرام، خلطة سبعة أصناف',
  'category': 'nuts',
  'price': 1150000,
  'oldPrice': 1400000,
  'rating': 4.6,
  'reviewCount': 151,
  'image': 'img/nuts-mix.jpg',
  'origin': 'طهران',
  'weight': '500 غرام',
  'stock': 40,
  'featured': false,
  'sold': 480,
  'description': 'خلطة مكسرات محلّاة من اللوز والفستق والبندق والفواكه المجففة، طازجة وبلا إضافات.',
  'tags': [
   'مكسرات'
  ]
 },
 {
  'slug': 'gaz-isfahan',
  'name': 'قز أصفهان الأصلي',
  'subtitle': '450 غرام، بحشوة الفستق',
  'category': 'sweets',
  'price': 560000,
  'oldPrice': null,
  'rating': 4.8,
  'reviewCount': 274,
  'image': 'img/baklava-1.jpg',
  'origin': 'أصفهان',
  'weight': '450 غرام',
  'stock': 35,
  'featured': false,
  'sold': 690,
  'description': 'حلوى قز أصفهان بعسل خاص وحشوة الفستق، في علبة هدية بشريط.',
  'tags': [
   'حلويات تقليدية',
   'هدية'
  ]
 },
 {
  'slug': 'qahve-turk',
  'name': 'قهوة تركية',
  'subtitle': '250 غرام، مطحونة ناعم',
  'category': 'tea-coffee',
  'price': 380000,
  'oldPrice': null,
  'rating': 4.4,
  'reviewCount': 89,
  'image': 'img/coffee-beans.jpg',
  'origin': 'طهران',
  'weight': '250 غرام',
  'stock': 44,
  'featured': false,
  'sold': 260,
  'description': 'قهوة تركية بتحميص متوسط وطحن ناعم، مناسبة للرَكوة والماكا.',
  'tags': [
   'قهوة'
  ]
 },
 {
  'slug': 'quri-mesi',
  'name': 'إبريق شاي نحاسي',
  'subtitle': '1.5 لتر، مطروق يدويًا',
  'category': 'handicrafts',
  'price': 4200000,
  'oldPrice': 4700000,
  'rating': 4.8,
  'reviewCount': 44,
  'image': 'img/samovar-4.jpg',
  'origin': 'زنجان',
  'weight': '1.5 لتر',
  'stock': 8,
  'featured': false,
  'sold': 58,
  'description': 'إبريق نحاسي مطروق يدويًا من زنجان بمقبض خشبي، مناسب للشاي والأعشاب.',
  'tags': [
   'حرفي'
  ]
 },
 {
  'slug': 'zafaran-negin',
  'name': 'زعفران نكين خراسان',
  'subtitle': '4 غرام، سرغل ممتاز',
  'category': 'saffron',
  'price': 1600000,
  'oldPrice': null,
  'rating': 4.9,
  'reviewCount': 118,
  'image': 'img/saffron-jar.jpg',
  'origin': 'تربت حيدرية، خراسان الرضوية',
  'weight': '4 غرام',
  'stock': 22,
  'featured': false,
  'sold': 300,
  'description': 'زعفران نكين بخيوط سميكة ومياسم حمراء، في برطمان زجاجي بغطاء محكم.',
  'tags': [
   'ممتاز',
   'هدية'
  ]
 },
 {
  'slug': 'termeh-yazd',
  'name': 'ترمه حريري',
  'subtitle': '1.5 متر، نقشة بته جقه',
  'category': 'carpet',
  'price': 2900000,
  'oldPrice': 3500000,
  'rating': 4.7,
  'reviewCount': 52,
  'image': 'img/textile.jpg',
  'origin': 'يزد',
  'weight': '1.5 متر',
  'stock': 9,
  'featured': false,
  'sold': 84,
  'description': 'ترمه يزدي منسوج يدويًا بنقشة بته جقه وأصباغ نباتية، مناسب لمفارش الطاولة وللإهداء.',
  'tags': [
   'يدوي'
  ]
 },
 {
  'slug': 'box-nowruz',
  'name': 'علبة هدايا النوروز',
  'subtitle': 'طقم كامل، 7 قطع',
  'category': 'gifts',
  'price': 2250000,
  'oldPrice': null,
  'rating': 4.9,
  'reviewCount': 63,
  'image': 'img/gift-boxes.jpg',
  'origin': 'طهران',
  'weight': 'طقم 7 قطع',
  'stock': 14,
  'featured': false,
  'sold': 120,
  'description': 'طقم النوروز يضم الزعفران والمكسرات والحلويات والسكاكر وبطاقة معايدة مكتوبة بخط اليد، في صندوق خشبي.',
  'tags': [
   'نوروز',
   'هدية'
  ]
 },
 {
  'slug': 'khatam-shiraz',
  'name': 'صندوق خاتم شيراز',
  'subtitle': '20×15 سم',
  'category': 'handicrafts',
  'price': 5600000,
  'oldPrice': null,
  'rating': 5.0,
  'reviewCount': 19,
  'image': 'img/wooden-box.jpg',
  'origin': 'شيراز',
  'weight': '20×15 سم',
  'stock': 4,
  'featured': false,
  'sold': 26,
  'description': 'صندوق خاتم شيراز بنقشة سداسية، جسمه من خشب الجوز وبطانته من المخمل.',
  'tags': [
   'خاتم',
   'قطعة فريدة'
  ]
 },
 {
  'slug': 'khorma-bam',
  'name': 'تمر مضافتي بم',
  'subtitle': '1 كيلوغرام، درجة أولى',
  'category': 'nuts',
  'price': 290000,
  'oldPrice': null,
  'rating': 4.5,
  'reviewCount': 203,
  'image': 'img/dates.jpg',
  'origin': 'بم، كرمان',
  'weight': '1 كيلوغرام',
  'stock': 55,
  'featured': false,
  'sold': 540,
  'description': 'تمر مضافتي بم طري الملمس بطعم قريب من الشوكولاتة، من قطاف الموسم.',
  'tags': [
   'تمر'
  ]
 },
 {
  'slug': 'sohan-qom',
  'name': 'سوهان قم',
  'subtitle': '500 غرام، بالزعفران',
  'category': 'sweets',
  'price': 480000,
  'oldPrice': 540000,
  'rating': 4.7,
  'reviewCount': 158,
  'image': 'img/brittle.jpg',
  'origin': 'قم',
  'weight': '500 غرام',
  'stock': 38,
  'featured': false,
  'sold': 430,
  'description': 'سوهان قم بالفستق والزعفران، في عبوة كرتونية واقية.',
  'tags': [
   'حلويات تقليدية'
  ]
 }
] };
})();

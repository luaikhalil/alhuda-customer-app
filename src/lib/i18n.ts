export type Lang = 'ar' | 'en';
const D: Record<string, [string, string]> = {
  home: ['الرئيسية', 'Home'], cats: ['الأقسام', 'Categories'], cart: ['السلة', 'Cart'], orders: ['طلباتي', 'Orders'], account: ['حسابي', 'Account'],
  search: ['ابحث عن منتج…', 'Search for a product…'], best: ['الأكثر مبيعاً', 'Best sellers'], add: ['أضف', 'Add'], oos: ['غير متوفر', 'Out of stock'],
  empty: ['السلة فارغة', 'Your cart is empty'], shop: ['ابدأ التسوق', 'Start shopping'], checkout: ['إتمام الطلب', 'Checkout'], total: ['الإجمالي', 'Total'],
  subtotal: ['المجموع', 'Subtotal'], fee: ['التوصيل', 'Delivery'], delivery: ['توصيل للمنزل', 'Home delivery'], pickup: ['استلام من المحل', 'Store pickup'],
  pickupS: ['بدون رسوم توصيل', 'No delivery fee'], name: ['الاسم', 'Name'], phone: ['رقم الجوال', 'Mobile number'], addr: ['العنوان', 'Address'],
  notes: ['ملاحظات', 'Notes'], payment: ['طريقة الدفع', 'Payment'], place: ['تأكيد الطلب', 'Place order'], login: ['تسجيل الدخول', 'Log in'],
  register: ['إنشاء حساب', 'Create account'], password: ['كلمة المرور', 'Password'], logout: ['تسجيل الخروج', 'Log out'], items: ['منتج', 'items'],
  noOrders: ['لا توجد طلبات بعد', 'No orders yet'], reorder: ['أعد الطلب', 'Reorder'], call: ['اتصل للطلب', 'Call to order'], wa: ['واتساب', 'WhatsApp'],
  gps: ['استخدم موقعي الحالي', 'Use my current location'], outRange: ['موقعك خارج نطاق التوصيل', 'Your location is outside the delivery area'],
  needLoc: ['حدد موقعك للتوصيل', 'Share your location for delivery'], min: ['الحد الأدنى للتوصيل', 'Minimum for delivery'], closed: ['المتجر مغلق حالياً', 'The store is closed right now'],
  saved: ['عناويني المحفوظة', 'Saved addresses'], saveAddr: ['احفظ هذا العنوان', 'Save this address'], lang: ['English', 'عربي'],
  deleteAcc: ['حذف الحساب', 'Delete account'], loginNeeded: ['سجّل الدخول لإتمام طلبك', 'Log in to place your order'],
  errSend: ['تعذّر إرسال طلبك — لم يصلنا بعد. تحقق من الإنترنت وأعد المحاولة أو أرسله عبر واتساب.', "We couldn't send your order. Check your connection and try again, or send it on WhatsApp."],
  oosList: ['هذه المنتجات غير متوفرة حالياً:', 'These items are out of stock:'], removeContinue: ['احذفها وتابع', 'Remove and continue'],
  done: ['تم استلام طلبك', 'Order received'], doneS: ['سنؤكد طلبك قريباً', "We'll confirm your order soon"], orderNo: ['رقم الطلب', 'Order no.'],
  loading: ['جاري التحميل…', 'Loading…'], retry: ['إعادة المحاولة', 'Retry'], noResults: ['لا توجد نتائج', 'No results'], offline: ['تعذّر تحميل المنتجات. تحقق من الإنترنت.', "Couldn't load products. Check your connection."],
  hours: ['ساعات العمل', 'Opening hours'], wrongAuth: ['الرقم أو كلمة المرور غير صحيحة', 'Wrong number or password'],
};
export const tr = (k: string, l: Lang) => (D[k] ? D[k][l === 'ar' ? 0 : 1] : k);
export const STEPS_D: [string[], string[]] = [
  ['تم الاستلام', 'التجهيز', 'في الطريق', 'تم التسليم'],
  ['Received', 'Preparing', 'On the way', 'Delivered'],
];
export const STEPS_P: [string[], string[]] = [
  ['تم الاستلام', 'التجهيز', 'جاهز للاستلام', 'تم التسليم'],
  ['Received', 'Preparing', 'Ready for pickup', 'Delivered'],
];
export const STATUS_IDX: Record<string, number> = { new: 0, confirmed: 0, preparing: 1, out: 2, ready: 2, delivered: 3, done: 3 };

export const paymentNotices={
 gateway:{title:'ورود به درگاه انجام نشد',description:'پیش از ادامه، وضعیت همین سفارش را بررسی کنید.',primary:'بررسی سفارش',secondary:'بازگشت به خانه'},
 verification:{title:'استعلام وضعیت پرداخت انجام نشد',description:'تا اعلام نتیجه، پرداخت را تکرار نکنید.',primary:'بررسی دوباره',secondary:'بازگشت به خانه'},
 'already-paid':{title:'این سفارش قبلاً پرداخت شده است',description:'جزئیات همین سفارش در دسترس است.',primary:'مشاهدهٔ سفارش',secondary:'بازگشت به خانه'},
 active:{title:'بستهٔ شما فعال است',description:'از خانه می‌توانید به برنامهٔ اختصاصی بروید.',primary:'ورود به برنامه',secondary:'بازگشت به خانه'},
 changed:{title:'جزئیات سفارش تغییر کرده است',description:'پیش از پرداخت، مبلغ و شرایط را بررسی کنید.',primary:'بررسی سفارش',secondary:'بازگشت به خانه'},
 cancelled:{title:'پرداخت لغو شد',description:'برای ادامه، وضعیت همین سفارش را بررسی کنید.',primary:'بازگشت به سفارش',secondary:'بازگشت به خانه'},
 update:{title:'نسخهٔ جدید آماده است',description:'می‌توانید در زمان مناسب برنامه را به‌روز کنید.',primary:'به‌روزرسانی',secondary:'بعداً'},
} as const
export type PaymentNoticeKind=keyof typeof paymentNotices

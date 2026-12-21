const lesson='/courses/business-management/lessons/performance-standards'
export const courseCases=[
 ['course:44','دوره‌ها · شروع‌نشده','/courses'],
 ['course:44a','دوره‌ها · در حال یادگیری','/courses'],
 ['course:44b','پیش‌نمایش پیش از پرداخت','/courses'],
 ['course:45','شروع درس',lesson],
 ['course:45a','پیش‌نمایش سرفصل‌ها',lesson],
 ['course:46','ادامهٔ درس','/courses/business-management/lessons/role-agreements'],
 ['course:47','دورهٔ تکمیل‌شده','/courses'],
 ['course:48','مرور درس تکمیل‌شده',lesson],
 ['course:G07','این بخش باز نشد','/courses'],
 ['course:L02','ویدیوی درس در دسترس نیست',lesson],
 ['course:L03','ویدیو پخش نشد',lesson],
 ['course:L04','محتوای آموزشی پیدا نشد',lesson],
 ['course:L06','این درس تکمیل شد',lesson],
 ['course:L08','دریافت دوره‌ها انجام نشد','/courses'],
 ['course:L09','ویدیو در حال بارگذاری است',lesson],
 ['course:L11a','زیرنویس در دسترس نیست',lesson],
 ['course:L11b','تمام‌صفحه در دسترس نیست',lesson],
 ['course:L12','این دوره تکمیل شد','/courses/business-management/lessons/document-processes'],
] as const
export const findCourseCase=(id:string)=>courseCases.find(item=>item[0]===id)
export const isCourseCase=(id:string)=>id.startsWith('course:')

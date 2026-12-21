export const profilingCases = [
 ['14.1','حوزهٔ فعالیت','/profile/1'],['14.1a','انتخاب حوزه','/profile/1?industry=picker'],['14.1b','جست‌وجو و انتخاب حوزه','/profile/1?industry=picker&q=صنعت'],
 ['14.2','نوع ارائه','/profile/2'],['14.3','مرحلهٔ کسب‌وکار','/profile/3'],['14.4','اولویت','/profile/4'],['14.5','دلایل مراجعه','/profile/5'],['14.6','هدف','/profile/6'],['14.7','زمان هفتگی','/profile/7'],
 ['P01','انتخاب گزینه الزامی است','/profile/3'],['P02','حداکثر دو دلیل','/profile/5'],['P03','هدف الزامی است','/profile/6'],['P04','سقف ۳۰۰ نویسهٔ هدف','/profile/6'],
 ['P05','حوزه‌ای پیدا نشد','/profile/1?industry=picker&q=تالار'],['P06','تأیید بدون انتخاب حوزه','/profile/1?industry=picker'],['P07','پاسخ تکمیل‌نشده','/profile/7'],['P09a','در حال ثبت اطلاعات','/profile/7'],['P09b','خطای ثبت و تلاش دوباره','/profile/7'],['P09c','ثبت موفق و شروع گفتگو','/profile/7'],['P10','خطای ذخیرهٔ پیش‌نویس','/profile/1'],['G09','پیش‌نویس قبلی در دسترس نیست','/profile/1'],
] as const
export type ProfileCaseId = typeof profilingCases[number][0]
export const findProfileCase = (id: string) => profilingCases.find(item => item[0] === id)
export const isProfileCase = (id: string) => Boolean(findProfileCase(id))

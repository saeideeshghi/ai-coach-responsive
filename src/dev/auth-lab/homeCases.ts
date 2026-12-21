export const homeCases=[
 ['home:40','Home · Preparing program','/home?preparing=1'],
 ['home:41','Home · Active program','/home'],
 ['home:41a','Home · Action under review','/home'],
 ['home:41b','Home · Next action available','/home'],
 ['home:41c','Home · Action requires revision','/home'],
 ['home:42','Home · Returning after pause','/home'],
 ['home:43','Home · Program completed','/home'],
 ['home:B14','پرداخت تأیید شد','/home'],
 ['home:B15a','آماده‌سازی بیشتر از معمول طول کشید','/home'],
 ['home:B15b','برنامه هنوز آماده نشده است','/home'],
 ['home:G04','دوباره وارد حساب شوید','/home'],
 ['home:NC08','بازخورد کوچ آماده است','/home'],
 ['home:NC09','۵ · مشروط','/home'],
 ['home:G12','این بخش موقتاً در دسترس نیست · مشروط','/home'],
] as const
export const findHomeCase=(id:string)=>homeCases.find(item=>item[0]===id)
export const isHomeCase=(id:string)=>id.startsWith('home:')

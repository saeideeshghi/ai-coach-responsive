import type { AuthCaseId } from './cases'
function fill(name: string,value:string) {
 const field=document.querySelector<HTMLInputElement>(`input[name="${name}"]`)
 if(!field)return
 Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')?.set?.call(field,value)
 field.dispatchEvent(new Event('input',{bubbles:true}))
 field.dispatchEvent(new Event('change',{bubbles:true}))
}
export function prepareCase(id:AuthCaseId) {
 if(id==='G06' || ['01','02','03','04','05','06','08'].includes(id) || id.startsWith('A17')) return
 fill('firstName',id==='A01'?'':'سامان')
 fill('lastName',id==='A02'?'':'رضایی')
 fill('email',id.startsWith('A03')?'wrong-email':document.querySelector('[name="firstName"]')&&id!=='A07'?'new-user@example.test':'demo@example.com')
 const password=['A04','A14'].includes(id)?'short':id==='A09'?'':'RayaDemo1!'
 fill('password',password)
 fill('confirmation',['A05','A15'].includes(id)?'Different1!':password)
 const terms=document.querySelector<HTMLInputElement>('[name="terms"]')
 if(terms && terms.checked !== (id!=='A06')) terms.click()
 if(['07','09','10','12'].includes(id)) return
 if(['A21','A22'].includes(id)) {
  Array.from(document.querySelectorAll('button')).find(b=>b.textContent?.includes('ورود با گوگل'))?.click()
 } else document.querySelector('form')?.requestSubmit()
 if(['A12','A23b','A23c'].includes(id)) {
  const observer=new MutationObserver(()=>{
   if(id==='A12'){
    const button=Array.from(document.querySelectorAll('button')).find(b=>b.textContent==='ارسال مجدد لینک')
    if(button){observer.disconnect();button.click()}
   }else if(location.pathname.endsWith('/email/verification')){
    observer.disconnect()
    history.pushState({rayaFrom:location.pathname},'',import.meta.env.BASE_URL+'email/verify?token=lab-verification&auth-case='+id)
    window.dispatchEvent(new PopStateEvent('popstate'))
   }
  })
  observer.observe(document.getElementById('root')!,{subtree:true,childList:true})
  return ()=>observer.disconnect()
 }
}

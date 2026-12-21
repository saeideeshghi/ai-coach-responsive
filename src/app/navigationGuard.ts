export const navigationRequestEvent='raya:before-navigation'
export function requestNavigation(proceed:()=>void) {
 const event=new CustomEvent(navigationRequestEvent,{cancelable:true,detail:proceed})
 if(!window.dispatchEvent(event))return false
 proceed();return true
}

import type { Plugin } from 'vite'
import { readdir, readFile } from 'node:fs/promises'
import { resolve, extname, basename } from 'node:path'
export function authReferencePlugin():Plugin {
 return {name:'auth-lab-references',apply:'serve',configureServer(server){
  const mobileIntro = resolve('../../Designn/Action-AND-Error/00-Intro-Login-SignUP')
  const authRoot=resolve(process.env.RAYA_AUTH_DESIGN_ROOT??'../../Doc/Designn/Action-AND-Error/01-Sing-Up-Page')
  const mobileProfile = resolve('../../Designn/Action-AND-Error/01-Profiling')
  const profileRoot=resolve(process.env.RAYA_PROFILE_DESIGN_ROOT??'../../Doc/Designn/Action-AND-Error/02-Profiling')
  const noticeRoot=resolve('../../Doc/Designn/Action-AND-Error/09-Notifaction-Report')
  const historyRoot=resolve('../../Doc/Designn/Action-AND-Error/08-History')
  const actionRoot=resolve('../../Doc/Designn/Action-AND-Error/07-Action')
  const courseRoot=resolve('../../Doc/Designn/Action-AND-Error/06-Cource')
  const homeRoot=resolve('../../Doc/Designn/Action-AND-Error/05-Home')
  const mobilePayment=resolve('../../Designn/Action-AND-Error/04-Payment')
  const paymentRoot=resolve('../../Doc/Designn/Action-AND-Error/04-Payment')
  const mobileCoach = resolve('../../Designn/Action-AND-Error/03-Coaching')
  const coachRoot=resolve('../../Doc/Designn/Action-AND-Error/03-Coaching')
  async function files(dir:string):Promise<string[]>{const result:string[]=[];for(const entry of await readdir(dir,{withFileTypes:true})){const path=resolve(dir,entry.name);if(entry.isDirectory())result.push(...await files(path));else if(['.png','.svg'].includes(extname(path)))result.push(path)}return result}
  const index=Promise.all(['Desk','Mobile'].map(async side=>({side,notice:await files(side==='Mobile'?resolve('../../Designn/Action-AND-Error/09-Notif'):resolve(noticeRoot,'Desck')).catch(()=>[]),history:await files(side==='Mobile'?resolve('../../Designn/Action-AND-Error/08-History'):resolve(historyRoot,'Desck')).catch(()=>[]),action:await files(side==='Mobile'?resolve('../../Designn/Action-AND-Error/07-Tracking'):resolve(actionRoot,'Desck')).catch(()=>[]),course:await files(side==='Mobile'?resolve('../../Designn/Action-AND-Error/06-Cource'):resolve(courseRoot,'Desck')).catch(()=>[]),home:await files(side==='Mobile'?resolve('../../Designn/Action-AND-Error/05-After-Payment'):resolve(homeRoot,'Desck')).catch(()=>[]),payment:await files(side==='Mobile'?mobilePayment:resolve(paymentRoot,side)).catch(()=>[]),coach:await files(side==='Mobile'?mobileCoach:resolve(coachRoot,side)).catch(()=>[]),auth:await files(side==='Mobile'?mobileIntro:resolve(authRoot,side)).catch(()=>[]),profile:await files(side==='Mobile'?mobileProfile:resolve(profileRoot,'Desck')).catch(()=>[])})))
  server.middlewares.use(async(req,res,next)=>{
   const url=new URL(req.url??'/', 'http://localhost')
   if(url.pathname!=='/__auth-reference'){next();return}
   const side=url.searchParams.get('device'),id=url.searchParams.get('id'),format=url.searchParams.get('format')
   if(!id||!['Desk','Mobile'].includes(side??'')||!['png','svg'].includes(format??'')){res.statusCode=400;res.end();return}
   const collection=(await index).find(item=>item.side===side)
   const notice=id.startsWith('notice:'),history=id.startsWith('history:'),action=id.startsWith('action:'),course=id.startsWith('course:'),home=id.startsWith('home:'),payment=id.startsWith('pay:'),referenceId=notice?id.slice(7):history?id.slice(8):action?id.slice(7):course?id.slice(7):home?id.slice(5):payment?id.slice(4):id
   const profile=id.startsWith('14.')||id.startsWith('P')||id==='G09',name=id==='chat-fragment'?'Group 90':history&&referenceId==='500'?'۵۰۰':id==='P04'?'۳۰۰':referenceId
   const coaching=/^(C|S|W)/.test(id)||['20','21','22','23','24','25','26','chat-fragment','27','28','29','30','B05h','G01','G03'].includes(id)
   const paths=notice?collection?.notice:history?collection?.history:action?collection?.action:course?collection?.course:home?collection?.home:payment?collection?.payment:coaching?collection?.coach:profile?collection?.profile:collection?.auth
   const path=paths?.find(path=>(basename(path).startsWith(name+' · ')||basename(path)===name+'.'+format)&&path.endsWith('.'+format))
   if(!path){res.statusCode=404;res.end('Reference not supplied');return}
   res.setHeader('Content-Type',format==='png'?'image/png':'image/svg+xml');res.setHeader('Cache-Control','no-store');res.end(await readFile(path))
  })
 }}
}

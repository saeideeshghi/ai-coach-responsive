export function isolatePreviewStorage() {
 // Comparison frames share a tab but must never share session fixtures.
 const entries = new Map<string,string>()
 const storage: Storage = {
  get length(){return entries.size},
  key: index => Array.from(entries.keys())[index] ?? null,
  clear: () => entries.clear(),
  getItem: key => entries.get(key) ?? null,
  removeItem: key => { entries.delete(key) },
  setItem: (key,value) => { entries.set(key,String(value)) },
 }
 Object.defineProperty(window,'sessionStorage',{configurable:true,value:storage})
}

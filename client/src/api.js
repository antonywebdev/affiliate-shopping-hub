const BASE=import.meta.env.VITE_API_URL||'http://localhost:5000/api';
export async function api(path,options={}){const token=localStorage.getItem('ash_token');const res=await fetch(`${BASE}${path}`,{...options,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`} :{}),...options.headers}});const data=await res.json().catch(()=>({}));if(!res.ok)throw new Error(data.message||data.errors?.[0]?.msg||'Request failed');return data;}
export const asset=(url)=>url||'https://placehold.co/600x420/f1f5f9/64748b?text=Product';

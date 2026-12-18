import { useEffect, useState, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { API, imageUrl } from "@/lib/shop";
import { useLanguage } from "./Shell";
import "@/styles/pages/categories.css";
const themes = [
 ["traditional", "Traditional", "تراثية", /traditional|heritage|تراث|تقليد/i],
 ["luxury", "Luxury", "فاخرة", /luxury|فاخ|فاخر/i],
 ["modest", "Modest", "محجبات", /modest|حجاب|محجب|محتشم/i],
 ["kids", "Children", "أطفال", /kids|child|أطفال|اطفال/i],
 ["accessories", "Accessories", "إكسسوارات", /accessor|اكسسوار|إكسسوار/i],
 ["modern", "Modern", "عصرية", /modern|contemporary|عصر/i],
];
export function CategoryCarousel({ products = [] }) {
 const { t, lang } = useLanguage();
 const [names,setNames] = useState([]);
 const [active,setActive] = useState(0);
 const gesture = useRef(null);
 const suppressClick = useRef(false);
 useEffect(()=>{let live=true;fetch(`${API}/shop/categories`,{cache:"no-store"}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(rows=>{if(live&&Array.isArray(rows))setNames(rows.map(x=>x.name).filter(Boolean))}).catch(()=>{});return()=>{live=false}},[]);
 const available = [...new Set([...names,...products.map(p=>p.category).filter(Boolean)])];
 const categories = themes.map(([id,en,ar,pattern])=>{
   const name = available.find(n=>n===id) || available.find(n=>pattern.test(n)) || id;
   return {name, label:t(en,ar), image:`/images/${id}.png`};
 });
 for(const name of available.filter(n=>!themes.some(x=>x[3].test(n)))) {
   const item=products.find(p=>p.category===name);
   categories.push({name,label:name,image:item?.image?imageUrl(item.image):"/images/aryam-hero-final.png"});
 }
 const total=categories.length;const current=total?active%total:0;
 if(!total)return null;
 const move=delta=>setActive(v=>(v+delta+total)%total);
 const position = i => i===current ? "center" : i===(current-1+total)%total ? (lang==="ar"?"right":"left") : i===(current+1)%total ? (lang==="ar"?"left":"right") : "hidden";
 const start = e => { gesture.current={x:e.clientX,y:e.clientY}; suppressClick.current=false; };
 const end = e => { const g=gesture.current; gesture.current=null; if(!g)return; const dx=e.clientX-g.x; if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(e.clientY-g.y)){suppressClick.current=true;move((dx<0?1:-1)*(lang==="ar"?-1:1));} };
 return <section className="aryam-categories" aria-label={t("Our collections","مجموعاتنا")}>
 <div className="categories-heading"><h2>{t("Explore our collections","اكتشفي مجموعاتنا")}</h2><div className="categories-decoration" aria-hidden="true"><span/><i>✦</i><span/></div></div>
 <div className="categories-carousel" onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();move((e.key==="ArrowLeft"?-1:1)*(lang==="ar"?-1:1));}}}>
 <button type="button" className="category-arrow arrow-left" onClick={()=>move(lang==="ar"?1:-1)} disabled={total<2} aria-label={lang==="ar"?"الفئة التالية":"Previous category"}><ChevronLeft/></button>
 <div className="categories-stage" onPointerDown={start} onPointerUp={end} onPointerCancel={()=>{gesture.current=null}} onDragStart={e=>e.preventDefault()} onClickCapture={e=>{if(suppressClick.current){e.preventDefault();e.stopPropagation();suppressClick.current=false;}}}>
 {categories.map((c,i)=>{const pos=position(i);return <article key={c.name} className={`category-card category-${pos}`} aria-hidden={pos==="hidden"}>
 {pos==="center"?<Link to="/ready-dresses" search={{category:c.name}} className="category-image"><img src={c.image} alt={c.label} draggable={false}/><div className="category-overlay"><span>{t("Explore collection","اكتشفي المجموعة")}</span></div></Link>:<button type="button" className="category-image" onClick={()=>setActive(i)} tabIndex={pos==="hidden"?-1:0} aria-label={c.label}><img src={c.image} alt={c.label} loading="lazy" draggable={false}/></button>}
 <div className="category-info"><h3>{c.label}</h3></div></article>})}
 </div>
 <button type="button" className="category-arrow arrow-right" onClick={()=>move(lang==="ar"?-1:1)} disabled={total<2} aria-label={lang==="ar"?"الفئة السابقة":"Next category"}><ChevronRight/></button></div>
 <div className="category-dots">{categories.map((c,i)=><button key={c.name} type="button" className={i===current?"selected":""} aria-label={c.label} aria-pressed={i===current} onClick={()=>setActive(i)}/>)}</div><span className="category-status" aria-live="polite">{current+1} / {total}</span></section>;
}

import { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowUpRight, ZoomIn, ZoomOut, Minus, Plus, ShoppingBag, Check, ChevronDown } from 'lucide-react';
import { API, addToCart, imageUrl } from '@/lib/shop';
import { useLanguage } from './Shell';
import { ProductGrid, fabricTranslations } from './Products';
import { Button } from '@/components/ui/button';
import '@/styles/pages/product-details.css';

export function ProductDetailsPage({id}) {
  const {t,lang}=useLanguage();
  const [products,setProducts]=useState(null),[error,setError]=useState(false),[retry,setRetry]=useState(0);
  const [quantity,setQuantity]=useState(1),[zoom,setZoom]=useState(false),[added,setAdded]=useState(false),[cartError,setCartError]=useState(false);
  useEffect(()=>{const controller=new AbortController();setError(false);setProducts(null);
    fetch(`${API}/products`,{cache:'no-store',signal:controller.signal}).then(r=>{if(!r.ok)throw Error('Products unavailable');return r.json();}).then(data=>{if(!Array.isArray(data))throw Error('Invalid products');setProducts(data);}).catch(e=>{if(e.name!=='AbortError')setError(true);});return ()=>controller.abort();},[id,retry]);
  const p=products?.find(x=>String(x.id)===String(id));
  const name=p&&(lang==='ar'?p.ar||p.name:p.name||p.ar);
  const description=p&&(lang==='ar'?p.descriptionAr||p.description:p.description||p.descriptionAr);
  const detail=p&&(lang==='ar'?p.detailAr||p.detail:p.detail||p.detailAr);
  const related=p?products.filter(x=>String(x.id)!==String(id)).sort((a,b)=>Number(b.category===p.category)-Number(a.category===p.category)).slice(0,3):[];
  const buyable=p&&Number(p.price)>0;
  function change(n){setQuantity(Math.max(1,Math.min(99,n)));setAdded(false);}
  function add(){try{addToCart(p,quantity,{redirect:false});setAdded(true);setCartError(false);}catch{setCartError(true);}}
  return <main className="container dress-page">
    <nav className="dress-breadcrumb" aria-label={t('Breadcrumb','مسار الصفحة')}><Link to="/">{t('Home','الرئيسية')}</Link><span>/</span><Link to="/ready-dresses">{t('Collection','أثواب جاهزة')}</Link>{name&&<><span>/</span><span aria-current="page">{name}</span></>}</nav>
    {error?<div className="dress-state" role="alert"><p>{t('Unable to load this dress.','تعذر تحميل الثوب.')}</p><Button onClick={()=>setRetry(n=>n+1)}>{t('Try again','إعادة المحاولة')}</Button></div>:!products?<div className="dress-state" role="status">{t('Loading dress…','جاري تحميل الثوب…')}</div>:!p?<div className="dress-state"><p>{t('This dress is no longer available.','هذا الثوب غير متاح حالياً.')}</p><Link to="/ready-dresses">{t('Explore the collection','اكتشفي المجموعة')}</Link></div>:<>
      <div className="dress-layout">
        <div className="dress-gallery"><button type="button" className={`dress-photo ${zoom?'is-zoomed':''}`} aria-label={zoom?t('Zoom out','تصغير الصورة'):t('Zoom in','تكبير الصورة')} aria-pressed={zoom} onClick={()=>setZoom(v=>!v)}><img src={imageUrl(p.image)} alt={name}/><span className="dress-zoom">{zoom?<ZoomOut/>:<ZoomIn/>}</span></button><p className="dress-photo-hint">{t('Tap the image to explore the embroidery','اضغطي على الصورة لتأمل تفاصيل التطريز')}</p></div>
        <div className="dress-information"><p className="eyebrow">{t('The Aryam collection','مجموعة أريام')}{p.category?` · ${p.category}`:''}</p><h1>{name}</h1><p className="dress-price">{buyable?`$${Number(p.price).toFixed(2)}`:t('Price on request','السعر عند الاستفسار')}</p>{description&&<p className="dress-description">{description}</p>}
          <div className="dress-specs">{p.fabric&&<div><span>{t('Fabric','القماش')}</span><strong>{t(p.fabric,fabricTranslations[p.fabric]||p.fabric)}</strong></div>}{p.color&&<div><span>{t('Color','اللون')}</span><strong>{p.color}</strong></div>}<div><span>{t('Embroidery','التطريز')}</span><strong>{t('Palestinian Tatreez','تطريز فلسطيني')}</strong></div></div>
          {buyable&&<div className="dress-purchase"><span>{t('Quantity','الكمية')}</span><div className="dress-quantity"><button type="button" disabled={quantity<=1} aria-label={t('Decrease quantity','تقليل الكمية')} onClick={()=>change(quantity-1)}><Minus size={18}/></button><output>{quantity}</output><button type="button" disabled={quantity>=99} aria-label={t('Increase quantity','زيادة الكمية')} onClick={()=>change(quantity+1)}><Plus size={18}/></button></div><p>{t('Subtotal','المجموع')}: <strong>${(Number(p.price)*quantity).toFixed(2)}</strong></p><Button variant="atelier" onClick={add}><ShoppingBag/>{t('Add to cart','أضيفي للسلة')}</Button>{added&&<div className="dress-feedback" role="status"><Check size={18}/>{t('Added to your cart','تمت الإضافة للسلة')} <Link to="/cart">{t('View cart','عرض السلة')}</Link></div>}{cartError&&<p role="alert">{t('Could not update cart. Please try again.','تعذر تحديث السلة، حاولي مرة أخرى.')}</p>}</div>}
          <div className="dress-accordions"><details open><summary>{t('Dress details','تفاصيل الثوب')}<ChevronDown size={18}/></summary><p>{detail||description||t('Explore the photo for details.','تأملي الصورة للاطلاع على التفاصيل.')}</p></details><details><summary>{t('Make it yours','صمّمي ثوبكِ')}<ChevronDown size={18}/></summary><p>{t('Explore the design studio to create your own dress.','اكتشفي استوديو التصميم لتصميم ثوبكِ الخاص.')}</p><Link to="/design">{t('Design your dress','صمّمي ثوبكِ')} <ArrowUpRight size={16}/></Link></details></div>
        </div>
      </div>
      {!!related.length&&<section className="dress-related"><h2>{t('You may also like','قد يعجبكِ أيضاً')}</h2><ProductGrid products={related}/></section>}
    </>}
  </main>;
}

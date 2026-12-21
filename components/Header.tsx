import React, {useState} from 'react';
import {Link, NavLink} from 'react-router-dom';
import {FiMenu,FiX} from 'react-icons/fi';
import {primaryNav} from '../data/siteContent';
import WhatsAppLink from './WhatsAppLink';

export default function Header(){
  const [open,setOpen]=useState(false);
  return <header className="mast" onKeyDown={e=>{if(e.key==='Escape')setOpen(false)}} onClick={e=>{if((e.target as Element).closest('a'))setOpen(false)}}>
    <Link to="/"><img src="/sevalitransparentlogo.png" width="70" height="64" alt="Sevali Energy"/></Link>
    <nav id="navigation" className={open?'expanded':''}>
      {primaryNav.filter(item=>!['/','/contact','/fire-safety','/how-it-works'].includes(item.to)).map(item=>
        <NavLink key={item.to} to={item.to}>{item.title}</NavLink>)}
    </nav>
    <div className="mast-actions">
      <WhatsAppLink compact/>
      <Link className="cta" to="/contact">Consultation</Link>
    </div>
    <button aria-controls="navigation" aria-expanded={open} aria-label="Menu" onClick={()=>setOpen(!open)}>{open?<FiX/>:<FiMenu/>}</button>
  </header>
}

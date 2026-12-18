import React from 'react';
import {Link,useLocation} from 'react-router-dom';
import {primaryNav,resources} from '../data/siteContent';

export default function Footer(){
  const {pathname}=useLocation();
  return <footer>
    {pathname!='/contact'&&<div className="band flex flex-wrap items-center justify-between gap-6">
      <h2>What does your site need?</h2><Link className="cta" to="/contact">Start a consultation</Link>
    </div>}
    <div className="footlinks">
      <Link to="/">Sevali Energy</Link>
      {[...primaryNav.slice(1),...resources,{to:'/history',title:'History'}].map(item=><Link key={item.to} to={item.to}>{item.title}</Link>)}
    </div>
  </footer>
}

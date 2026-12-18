import React from 'react';

interface PageHeroProps {
  title:string;
  subtitle:string;
  image?:string;
  children?:React.ReactNode;
}

export default function PageHero({title,subtitle,image,children}:PageHeroProps){
  return <section className={'band intro '+(image?'pair deep':'tint')}>
    <div><h1>{title}</h1><p>{subtitle}</p>
    {children&&<div className="mt-7 flex flex-wrap gap-4">{children}</div>}</div>
    {image&&<img width="600" height="420" src={image} alt=""/>}
  </section>;
}

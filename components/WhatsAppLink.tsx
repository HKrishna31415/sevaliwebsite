import React from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import { contactInfo } from '../data/siteContent';

export default function WhatsAppLink({ compact = false }: { compact?: boolean }) {
  const label = 'Chat with Yalchin on WhatsApp';
  return <a href={`https://wa.me/${contactInfo.whatsapp.replace(/\D/g, '')}`}
    target="_blank" rel="noopener noreferrer" aria-label={label} title={label}
    className={compact ? 'whatsapp-icon' : 'inline-flex min-h-11 items-center gap-2 font-semibold text-emerald-800'}>
    <FaWhatsapp size={24} aria-hidden="true"/>
    {!compact && <span>{label}</span>}
  </a>;
}

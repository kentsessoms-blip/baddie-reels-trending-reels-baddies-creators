import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Bot, ChartNoAxesCombined, ShoppingBag, CalendarDays, CircleDollarSign, QrCode, Wifi, Users, Crown, Store, Globe } from 'lucide-react';
const features = [[Instagram,'All your socials','/register'],[Bot,'AI assistant','/jasmine'],[ChartNoAxesCombined,'Analytics','/pricing'],[ShoppingBag,'Store links','/register'],[CalendarDays,'Booking links','/register'],[CircleDollarSign,'Monetization tools','/register'],[QrCode,'Personal QR code','/register'],[Wifi,'NFC ready','/order'],[Users,'HBCU community','#baddies'],[Crown,'Baddest Baddie','#baddies'],[Store,'Business links','#businesses'],[Globe,'City & campus discovery','#schools']];
export default function HBCUFeatures() {
  return <div className="hb-features" aria-label="BaddieLink features">{features.map(([Icon, label, to]) => { const content = <><Icon aria-hidden="true" /><span>{label}</span></>; return to.startsWith('#') ? <a href={to} key={label}>{content}</a> : <Link to={to} key={label}>{content}</Link>; })}</div>;
}
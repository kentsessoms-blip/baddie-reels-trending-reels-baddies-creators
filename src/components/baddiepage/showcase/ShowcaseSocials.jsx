import React from 'react';
import { Instagram, Music2, Youtube, Twitch, Heart, ShoppingBag, CalendarDays, Mail, Star } from 'lucide-react';
const items = [[Instagram,'Instagram','https://instagram.com/'],[Music2,'TikTok','https://tiktok.com/'],[Youtube,'YouTube','https://youtube.com/'],[Twitch,'Twitch','https://twitch.tv/'],[null,'X','https://x.com/'],[null,'Snapchat','https://snapchat.com/'],[Heart,'Fan Club','#fan-access'],[ShoppingBag,'Shop','#shop'],[CalendarDays,'Events','#events'],[Mail,'Baddie.im','message'],[Star,'Tips','tips']];
export default function ShowcaseSocials({ onMessage, onTips }) {
  return <nav className="bps-socials" aria-label="Creator destinations">{items.map(([Icon,label,href]) => {
    const content = <>{Icon ? <Icon size={23} /> : <span className="bps-social-symbol">{label === 'X' ? '𝕏' : '👻'}</span>}<span>{label}</span></>;
    return ['message','tips'].includes(href) ? <button key={label} onClick={href === 'message' ? onMessage : onTips}>{content}</button> : <a key={label} href={href} target={href.startsWith('https') ? '_blank' : undefined} rel={href.startsWith('https') ? 'noopener noreferrer' : undefined}>{content}</a>;
  })}</nav>;
}
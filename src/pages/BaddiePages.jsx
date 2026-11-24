import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { useSeoMeta } from '@/hooks/useSeoMeta';
import { Image } from '@/components/ui/image';
import ShowcaseNav from '@/components/baddiepage/showcase/ShowcaseNav';
import ShowcaseIdentity from '@/components/baddiepage/showcase/ShowcaseIdentity';
import ShowcaseShare from '@/components/baddiepage/showcase/ShowcaseShare';
import ShowcaseSocials from '@/components/baddiepage/showcase/ShowcaseSocials';
import ShowcaseAbout from '@/components/baddiepage/showcase/ShowcaseAbout';
import ShowcaseGallery from '@/components/baddiepage/showcase/ShowcaseGallery';
import ShowcaseCommerce from '@/components/baddiepage/showcase/ShowcaseCommerce';
import ShowcaseDialog from '@/components/baddiepage/showcase/ShowcaseDialog';
import ShowcaseDiscover from '@/components/baddiepage/showcase/ShowcaseDiscover';
import { cover } from '@/components/baddiepage/showcase/showcaseData';
import '@/components/baddiepage/showcase/showcase.css';

export default function BaddiePages() {
  const { user } = useAuth();
  const accountPath = user ? '/dashboard' : '/register';
  const [modal, setModal] = useState(null), [cart, setCart] = useState([]), [discover, setDiscover] = useState(false);
  useSeoMeta({title:'BaddiePage | Your world, together',description:'Explore a showcase BaddiePage: social links, photos, fan access, shop and events. Create your own free page.',path:'/baddiepages',image:cover});
  const photo = index => setModal({kind:'photo',index,title:'KaylaBaddie Photos',text:`Showcase gallery · ${index + 1} of 5`});
  const bag = () => setModal({kind:'bag',title:'My Shopping Bag',text:'Try the showcase shopping experience. No real purchases.'});
  const add = product => { setCart(current => current.some(p => p.id === product.id) ? current.map(p => p.id === product.id ? {...p,quantity:p.quantity+1} : p) : [...current,{...product,quantity:1}]); bag(); };
  const message = () => setModal({kind:'message',title:'Message KaylaBaddie',text:'KaylaBaddie is a showcase creator, not a real member inbox. Real member pages use Baddie Reels messaging.'});
  const tier = t => setModal({kind:'tier',title:t?.name || 'Fan Access',text:'These fan tiers demonstrate the creator experience. No subscription is purchased or access granted in this showcase.'});
  return <div className="bps"><ShowcaseNav accountPath={accountPath} onBag={bag} onDiscover={() => setDiscover(true)} /><main className="bps-container">
    <ShowcaseIdentity onMessage={message}><ShowcaseShare /></ShowcaseIdentity>
    <ShowcaseSocials onMessage={message} onTips={() => setModal({kind:'tips',title:'Support a Creator',text:'Tips are illustrated here only. No payment is taken.'})} />
    <div className="bps-columns"><ShowcaseAbout /><ShowcaseGallery onPhoto={photo} onExclusive={() => document.getElementById('fan-access')?.scrollIntoView({behavior:'smooth'})} /><ShowcaseCommerce onAdd={add} onBag={bag} onTier={tier} onEvent={event => setModal({kind:'event',event,title:event.name,text:'Showcase event details'})} /></div>
    <section className="bps-cta"><h2>Get Your Own BaddiePage</h2><p>Create your free page, link all your social media, connect your BaddieTap, and share your world.</p><Link className="bps-button bps-primary" to={accountPath}>Create My Page</Link><div className="bps-cta-photo"><Image src={cover} alt="BaddiePage creators" className="w-full h-full" focalPointX={0.5} focalPointY={0.32} /></div></section>
    <footer className="bps-footer"><span>Showcase creator · photos, products, tiers and events are illustrative.</span><nav><Link to="/help">Help</Link><Link to="/privacy-policy">Privacy</Link><Link to="/terms-of-use">Terms</Link></nav></footer>
  </main><ShowcaseDialog modal={modal} onClose={() => setModal(null)} cart={cart} setCart={setCart} accountPath={accountPath} onPhoto={photo} />{discover && <ShowcaseDiscover open onClose={() => setDiscover(false)} />}</div>;
}
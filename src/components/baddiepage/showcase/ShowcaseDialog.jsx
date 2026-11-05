import React from 'react';
import { Link } from 'react-router-dom';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Image } from '@/components/ui/image';
import { photos } from '@/components/baddiepage/showcase/showcaseData';
export default function ShowcaseDialog({ modal, onClose, cart, setCart, accountPath, onPhoto }) {
  const total = cart.reduce((sum,p) => sum + p.price * p.quantity, 0);
  return <Dialog open={!!modal} onOpenChange={open => { if (!open) onClose(); }}><DialogContent className="bps-dialog"><DialogTitle>{modal?.title || 'BaddiePage'}</DialogTitle><DialogDescription>{modal?.text || 'Explore the BaddiePage showcase.'}</DialogDescription>
  {modal?.kind === 'photo' && <><Image src={photos[modal.index]} alt="Showcase gallery photo" fittingType="fit" className="w-full max-h-[60vh] aspect-[4/5]" /><div className="bps-dialog-actions"><button className="bps-button" onClick={() => onPhoto((modal.index + photos.length - 1) % photos.length)}>Previous</button><button className="bps-button" onClick={() => onPhoto((modal.index + 1) % photos.length)}>Next</button></div></>}
  {modal?.kind === 'bag' && <><div>{cart.length ? cart.map(p => <div className="bps-cart-row" key={p.id}><span>{p.name} × {p.quantity}<br />${(p.price*p.quantity).toFixed(2)}</span><button className="bps-button" onClick={() => setCart(cart.filter(item => item.id !== p.id))}>Remove</button></div>) : <p>Your demo bag is empty. Add a showcase product to try it.</p>}</div><strong>Total: ${total.toFixed(2)}</strong><p>No payment will be taken. These are showcase products.</p></>}
  {modal?.kind === 'event' && <p>{modal.event.date} · {modal.event.place}<br />This event is illustrative, not a bookable listing.</p>}
  {['message','tier','tips'].includes(modal?.kind) && <Link className="bps-button bps-primary" to={accountPath}>Create My Own Page</Link>}
  </DialogContent></Dialog>;
}
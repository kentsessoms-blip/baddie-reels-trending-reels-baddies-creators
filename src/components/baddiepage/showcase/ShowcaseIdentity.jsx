import React, { useState } from 'react';
import { BadgeCheck, MoreHorizontal } from 'lucide-react';
import { Image } from '@/components/ui/image';
import { cover, portrait } from '@/components/baddiepage/showcase/showcaseData';
export default function ShowcaseIdentity({ onMessage, children }) {
  const [followed, setFollowed] = useState(false);
  return <><div className="bps-cover"><Image src={cover} alt="Three creators in a neon-lit lounge" className="h-full w-full" focalPointX={0.5} focalPointY={0.32} /><div className="bps-cover-fade" /><p>Good<br />Girls<br />Link Up<br />Here ♡</p></div>
    <section className="bps-identity" id="creator"><div className="bps-person"><div className="bps-avatar"><Image src={portrait} alt="KaylaBaddie showcase portrait" className="h-full w-full" /></div><div><h1>KaylaBaddie <BadgeCheck size={21} /></h1><p className="bps-handle">@kaylabaddie</p><p>Model | Content Creator | Traveler | Fitness | Good Vibes Only<br />Life’s better when you tap in 💕</p></div></div>
    <div className="bps-actions"><button className="bps-button bps-primary" aria-pressed={followed} onClick={() => setFollowed(!followed)}>{followed ? 'Following' : 'Follow'}</button><button className="bps-button" onClick={onMessage}>Message</button><details className="bps-more"><summary aria-label="More profile actions"><MoreHorizontal size={20} /></summary><div><a href="#share-showcase">Share page</a><a href="#about-showcase">About Me</a></div></details></div>{children}</section></>;
}
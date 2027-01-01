import React, { useState } from 'react';
import { UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';

export default function MemberAvatarCircle({ to, label, photo, recent }) {
  const [loadedPhoto, setLoadedPhoto] = useState(null);
  const loaded = !!photo && loadedPhoto === photo;
  return (
    <Link to={to} className="member-rail-tile" aria-label={recent ? `${label}, recent reel` : label} title={recent ? `${label} · Recent reel` : label}>
      <span className="member-rail-ring" data-recent={recent || undefined}>
        <span className="member-rail-avatar">
          {!loaded && <UserRound size={25} aria-hidden="true" />}
          {photo && <Image src={photo} alt="" loading="lazy" decoding="async"
            className={`member-rail-photo${loaded ? ' is-loaded' : ''}`}
            onLoad={(event) => { if (!event.currentTarget.hasAttribute('data-error-image')) setLoadedPhoto(photo); }}
            onError={() => setLoadedPhoto(null)} />}
        </span>
      </span>
      <span className="member-rail-name">{label}</span>
    </Link>
  );
}
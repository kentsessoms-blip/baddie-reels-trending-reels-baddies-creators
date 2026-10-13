import React, { useState } from 'react';
import { Search, GraduationCap } from 'lucide-react';
const schools = [
 ['howard','Howard University','HU'],['spelman','Spelman College','S'],['morehouse','Morehouse College','M'],['famu','Florida A&M University','FAMU'],['ncat','North Carolina A&T','A&T'],['hampton','Hampton University','HU'],['clark-atlanta','Clark Atlanta University','CAU'],['tennessee-state','Tennessee State University','TSU'],['jackson-state','Jackson State University','JSU'],['southern','Southern University','SU'],['prairie-view','Prairie View A&M','PV'],['norfolk-state','Norfolk State University','NSU'],['morgan-state','Morgan State University','MSU'],['winston-salem-state','Winston-Salem State University','WSSU'],['north-carolina-central','North Carolina Central','NCCU'],['alabama-state','Alabama State University','ASU'],['alabama-am','Alabama A&M University','AAMU'],['grambling','Grambling State University','G']
];
// Illustrative AI-generated campus photography, cycled across the school tiles so every tile isn't the same picture.
const campusPhotos = [
 'https://media.base44.com/images/public/6ab041b4a106539f0880807e/9833f44d8_generated_image.png',
 'https://media.base44.com/images/public/6ab041b4a106539f0880807e/ba27427f7_generated_image.png',
 'https://media.base44.com/images/public/6ab041b4a106539f0880807e/29c00b069_generated_image.png',
 'https://media.base44.com/images/public/6ab041b4a106539f0880807e/98abdec51_generated_image.png',
 'https://media.base44.com/images/public/6ab041b4a106539f0880807e/bb477f6e2_generated_image.png',
 'https://media.base44.com/images/public/6ab041b4a106539f0880807e/be60cf0aa_generated_image.png'
];
export default function HBCUSchools({ selected, onSelect }) {
 const [search, setSearch] = useState('');
 const matches = schools.filter(([, name, initials]) => `${name} ${initials}`.toLowerCase().includes(search.toLowerCase()));
 return <section id="schools" className="hb-schools"><div className="hb-section-heading"><div><h2>Find <span>HBCU Baddies</span></h2><p>Represent your school</p></div><label className="hb-search"><Search size={18} /><input aria-label="Search HBCU schools" placeholder="Search your HBCU…" value={search} onChange={e => setSearch(e.target.value)} /></label></div><div className="hb-school-grid">{matches.map(([id, name, initials], index) => <button key={id} aria-pressed={selected.id === id} className={selected.id === id ? 'hb-school hb-school-selected' : 'hb-school'} onClick={() => onSelect({ id, name })}><div className="hb-school-art" style={{ backgroundImage: `linear-gradient(hsl(var(--hb-night)/.1),hsl(var(--hb-night)/.75)),url('${campusPhotos[index % campusPhotos.length]}')` }}><GraduationCap size={15} /><strong>{initials}</strong></div><span>{name}</span></button>)}</div>{!matches.length && <p className="hb-empty">No schools match “{search}”. Try another name.</p>}</section>;
}
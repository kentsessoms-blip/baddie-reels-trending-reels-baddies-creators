import { describe, it, expect } from 'vitest';
import { normalizeDraft,toggleDestination,exportDraft,safeHttps,DESTINATIONS } from '../src/lib/liveStudioPlanner.js';
describe('live studio planning',()=>{
  it('does not accept invalid channels, duplicates, packages or invalid duration',()=>{expect(normalizeDraft({plan:'invalid',destinations:['youtube','youtube','bogus','x'],minutes:-5})).toMatchObject({plan:'elite',destinations:['youtube','x'],minutes:5});});
  it('limits Elite to three external channels',()=>{expect(normalizeDraft({destinations:DESTINATIONS.map(x=>x.id)}).destinations).toHaveLength(3);});
  it('limits Broadcast Pro to six and trims on downgrade',()=>{const d=normalizeDraft({plan:'broadcast',destinations:DESTINATIONS.map(x=>x.id)});expect(d.destinations).toHaveLength(6);expect(normalizeDraft({...d,plan:'elite'}).destinations).toHaveLength(3);});
  it('prevents member-only content going to external channels',()=>{const d=normalizeDraft({audience:'members',destinations:['youtube']});expect(d.destinations).toEqual([]);expect(toggleDestination(d,'youtube').destinations).toEqual([]);});
  it('validates HTTPS and rejects embedded credentials',()=>{expect(safeHttps('https://example.com/book')).toBe('https://example.com/book');expect(safeHttps('javascript:alert(1)')).toBe('');expect(safeHttps('https://name:secret@example.com')).toBe('');expect(safeHttps('http://example.com')).toBe('');});
  it('exports only planned status and counts destination minutes',()=>{expect(exportDraft({title:'Show',minutes:30,destinations:['youtube','x'],pinnedLabel:'Book',pinnedUrl:'https://example.com/book',streamKey:'SECRET'},'Baddie')).toEqual({version:1,brand:'Baddie',status:'planning_only',title:'Show',audience:'public',proposed_package:'Elite',format:'landscape',minutes:30,planned_external_channels:['youtube','x'],destination_minutes:60,pinned_link:{label:'Book',url:'https://example.com/book'}});});
});


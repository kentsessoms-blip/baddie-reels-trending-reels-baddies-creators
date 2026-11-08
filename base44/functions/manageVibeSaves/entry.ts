import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// A member's saved BaddieVibes and the named collections they group them into.
//
// Every read and write is scoped to the signed-in member: the collection id and
// vibe id come from the caller, but ownership is always re-verified against the
// stored records before anything is changed.

const MAX_COLLECTIONS = 30;
const MAX_SAVES = 200;
const PAGE_SIZE = 24;

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e?.status === 401 ? null : Promise.reject(e)));
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || '');

    const loadCollections = async () =>
      (await base44.asServiceRole.entities.VibeCollection.filter({ user_id: user.id }, 'order', MAX_COLLECTIONS)) || [];
    const loadSaves = async () =>
      (await base44.asServiceRole.entities.VibeEngagement.filter(
        { user_id: user.id, type: 'save', status: 'active' },
        '-created_date',
        MAX_SAVES
      )) || [];

    if (action === 'create_collection') {
      const name = String(body?.name || '').replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 60);
      if (!name) return Response.json({ error: 'name_required' }, { status: 400 });
      const existing = await loadCollections();
      if (existing.length >= MAX_COLLECTIONS) return Response.json({ error: 'collection_limit' }, { status: 400 });
      if (existing.some((row: any) => String(row.name || '').toLowerCase() === name.toLowerCase())) {
        return Response.json({ error: 'name_taken' }, { status: 400 });
      }
      const created = await base44.asServiceRole.entities.VibeCollection.create({
        user_id: user.id,
        name,
        order: existing.length,
      });
      return Response.json({ collection: { id: created.id, name: created.name, count: 0 } });
    }

    if (action === 'rename_collection') {
      const id = String(body?.collection_id || '');
      const name = String(body?.name || '').replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 60);
      if (!id || !name) return Response.json({ error: 'invalid_request' }, { status: 400 });
      const owned = (await loadCollections()).find((row: any) => row.id === id);
      if (!owned) return Response.json({ error: 'collection_not_found' }, { status: 404 });
      const updated = await base44.asServiceRole.entities.VibeCollection.update(id, { name });
      return Response.json({ collection: { id: updated.id, name: updated.name } });
    }

    if (action === 'delete_collection') {
      const id = String(body?.collection_id || '');
      if (!id) return Response.json({ error: 'invalid_request' }, { status: 400 });
      const owned = (await loadCollections()).find((row: any) => row.id === id);
      if (!owned) return Response.json({ error: 'collection_not_found' }, { status: 404 });
      // The saves themselves are kept: removing a collection only ungroups them.
      await base44.asServiceRole.entities.VibeEngagement.updateMany(
        { user_id: user.id, type: 'save', status: 'active', collection_id: id },
        { $set: { collection_id: '' } }
      );
      await base44.asServiceRole.entities.VibeCollection.delete(id);
      return Response.json({ deleted: true });
    }

    if (action === 'assign') {
      const vibeId = String(body?.vibe_id || '');
      const collectionId = String(body?.collection_id || '');
      if (!vibeId) return Response.json({ error: 'invalid_request' }, { status: 400 });
      if (collectionId) {
        const owned = (await loadCollections()).some((row: any) => row.id === collectionId);
        if (!owned) return Response.json({ error: 'collection_not_found' }, { status: 404 });
      }
      const mine = await base44.asServiceRole.entities.VibeEngagement.filter(
        { user_id: user.id, vibe_id: vibeId, type: 'save', status: 'active' },
        '-created_date',
        1
      );
      if (mine[0]) await base44.asServiceRole.entities.VibeEngagement.update(mine[0].id, { collection_id: collectionId });
      else
        await base44.asServiceRole.entities.VibeEngagement.create({
          user_id: user.id,
          vibe_id: vibeId,
          type: 'save',
          status: 'active',
          collection_id: collectionId,
        });
      return Response.json({ saved: true, collection_id: collectionId });
    }

    if (action === 'unsave') {
      const vibeId = String(body?.vibe_id || '');
      if (!vibeId) return Response.json({ error: 'invalid_request' }, { status: 400 });
      const mine = await base44.asServiceRole.entities.VibeEngagement.filter(
        { user_id: user.id, vibe_id: vibeId, type: 'save', status: 'active' },
        '-created_date',
        1
      );
      if (mine[0]) await base44.asServiceRole.entities.VibeEngagement.update(mine[0].id, { status: 'removed' });
      return Response.json({ saved: false });
    }

    if (action === 'collections' || action === 'saved') {
      const collectionId = String(body?.collection_id || '');
      const offset = Math.max(0, Number(body?.cursor || 0) || 0);
      const [saves, collections] = await Promise.all([loadSaves(), loadCollections()]);

      const counts = new Map<string, number>();
      for (const save of saves) {
        const key = String(save.collection_id || '');
        counts.set(key, (counts.get(key) || 0) + 1);
      }
      const collectionList = collections.map((row: any) => ({
        id: row.id,
        name: row.name,
        count: counts.get(row.id) || 0,
      }));
      const ungrouped = counts.get('') || 0;

      if (action === 'collections') {
        return Response.json({ collections: collectionList, ungrouped, total: saves.length });
      }

      const rows = collectionId
        ? saves.filter((save: any) => String(save.collection_id || '') === collectionId)
        : saves;
      const page = rows.slice(offset, offset + PAGE_SIZE);
      const vibeIds = page.map((save: any) => save.vibe_id).filter(Boolean);

      const vibes = vibeIds.length
        ? (await base44.asServiceRole.entities.BaddieLink.filter(
            { id: { $in: vibeIds }, category: 'reel' },
            '-created_date',
            PAGE_SIZE
          )) || []
        : [];
      const vibeById = new Map(vibes.map((vibe: any) => [vibe.id, vibe]));
      const profileIds = Array.from(new Set(vibes.map((vibe: any) => vibe.profile_id).filter(Boolean)));
      const profiles = profileIds.length
        ? (await base44.asServiceRole.entities.BaddieProfile.filter(
            { id: { $in: profileIds } },
            '-created_date',
            50
          )) || []
        : [];
      const profileById = new Map(profiles.map((profile: any) => [profile.id, profile]));

      const items = page.map((save: any) => {
        const vibe = vibeById.get(save.vibe_id);
        const creator = vibe ? profileById.get(vibe.profile_id) : null;
        return {
          vibe_id: save.vibe_id,
          collection_id: save.collection_id || '',
          saved_at: save.created_date,
          // A saved vibe that stopped being public stays listed so the member can
          // remove it, but it is never presented as playable.
          available: !!vibe && vibe.enabled !== false && vibe.reel_status === 'published',
          title: vibe?.label || '',
          thumbnail: vibe?.reel_thumbnail || '',
          platform: vibe?.reel_platform || '',
          creator_username: creator?.username || '',
          creator_display_name: creator?.display_name || '',
          creator_photo_url: creator?.photo_url || '',
        };
      });

      return Response.json({
        items,
        collections: collectionList,
        ungrouped,
        total: rows.length,
        next_cursor: offset + PAGE_SIZE < rows.length ? offset + PAGE_SIZE : null,
      });
    }

    return Response.json({ error: 'unknown_action' }, { status: 400 });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
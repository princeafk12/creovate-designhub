import {firebaseUser, firestoreAdminGet, firestoreAdminQuery, firestoreAdminWrite, firestoreAdminDeleteMany, json} from '../../../_lib/firebase.js';

const OWNER_EMAIL = 'olanitealabij2023@gmail.com';
const validId = value => /^[A-Za-z0-9_-]{1,128}$/.test(value || '');

async function requireOwner(request, env) {
  const user = await firebaseUser(request, env);
  if (!user) return {response: json({error: 'Your administrator session has expired. Log in again.'}, 401)};
  if (user.email !== OWNER_EMAIL) return {response: json({error: 'Owner administrator access is required.'}, 403)};
  const profile = await firestoreAdminGet({env, collection: 'profiles', documentId: user.uid});
  if (profile?.role !== 'admin' || String(profile.email || '').toLowerCase() !== OWNER_EMAIL) {
    return {response: json({error: 'Owner administrator access is required.'}, 403)};
  }
  return {user};
}

export async function onRequestPatch({request, env, params}) {
  const id = String(params?.id || '');
  if (!validId(id)) return json({error: 'Portfolio piece not found.'}, 404);
  try {
    const access = await requireOwner(request, env);
    if (access.response) return access.response;
    const item = await firestoreAdminGet({env, collection: 'portfolio_items', documentId: id});
    if (!item) return json({error: 'Portfolio piece not found.'}, 404);
    const body = await request.json().catch(() => null);
    const title = String(body?.title || '').trim();
    if (!title || title.length > 100) return json({error: 'Enter a name of 1 to 100 characters.'}, 400);
    await firestoreAdminWrite({
      env,
      collection: 'portfolio_items',
      documentId: id,
      fields: {title, updated_at: new Date().toISOString()},
      currentDocument: {exists: true}
    });
    return json({saved: true, id, title});
  } catch (error) {
    console.error('CREOVATE portfolio rename failed', error);
    return json({error: 'The portfolio name could not be saved. Please try again.'}, 503);
  }
}

export async function onRequestDelete({request, env, params}) {
  const id = String(params?.id || '');
  if (!validId(id)) return json({error: 'Portfolio piece not found.'}, 404);
  try {
    const access = await requireOwner(request, env);
    if (access.response) return access.response;
    const item = await firestoreAdminGet({env, collection: 'portfolio_items', documentId: id});
    if (!item) return json({error: 'Portfolio piece not found.'}, 404);

    const documents = [{collection: 'portfolio_items', documentId: id}];
    const imageId = String(item.image_id || '');
    let imageDeleted = false;
    if (validId(imageId)) {
      const [image, references] = await Promise.all([
        firestoreAdminGet({env, collection: 'portfolio_images', documentId: imageId}),
        firestoreAdminQuery({env, collection: 'portfolio_items', where: [['image_id', imageId]], limit: 100})
      ]);
      const imageIsShared = references.some(reference => reference.id !== id);
      if (image && !imageIsShared) {
        documents.push({collection: 'portfolio_images', documentId: imageId});
        imageDeleted = true;
      }
    }
    await firestoreAdminDeleteMany({env, documents});
    return json({deleted: true, image_deleted: imageDeleted});
  } catch (error) {
    console.error('CREOVATE portfolio delete failed', error);
    return json({error: 'The portfolio piece could not be deleted. Please try again.'}, 503);
  }
}

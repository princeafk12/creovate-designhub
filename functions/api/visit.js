import {recordDailyVisit} from '../_lib/firebase.js';

export async function onRequestPost({request, env}) {
  let visitorId;
  try {
    ({visitorId} = await request.json());
  } catch {
    return new Response(null, {status: 400});
  }
  if (typeof visitorId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(visitorId)) {
    return new Response(null, {status: 400});
  }
  const day = new Date(Date.now() + 3600000).toISOString().slice(0, 10);
  try {
    await recordDailyVisit(env, day, visitorId.toLowerCase());
    return new Response(null, {status: 204, headers: {'cache-control': 'no-store'}});
  } catch {
    return new Response(null, {status: 503, headers: {'cache-control': 'no-store'}});
  }
}

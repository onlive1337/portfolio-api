import { getNowPlayingFromKoito } from '../../lib/koito';
import { errorResponse, jsonResponse, optionsResponse, CacheControl } from '../../lib/response';

export async function OPTIONS() {
  return optionsResponse();
}

export async function GET() {
  try {
    const track = await getNowPlayingFromKoito();
    return jsonResponse(track, { cache: CacheControl.NO_CACHE });
  } catch (error) {
    console.error('Koito error:', error);
    return errorResponse('Koito is unavailable', 502, error);
  }
}

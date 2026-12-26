import { getCurrentGame } from '../../lib/steam';
import { errorResponse, jsonResponse, optionsResponse, CacheControl } from '../../lib/response';

export async function OPTIONS() {
  return optionsResponse();
}

export async function GET() {
  try {
    const game = await getCurrentGame();
    
    // Use short cache for live status, medium for recent games
    const cacheControl = game?.isPlaying ? CacheControl.NO_CACHE : CacheControl.MEDIUM;

    return jsonResponse(game, { cache: cacheControl });
  } catch (error) {
    console.error('Steam error:', error);
    return errorResponse('Steam is unavailable', 502, error);
  }
}
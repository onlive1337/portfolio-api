import { env } from '../../lib/env';
import { errorResponse, jsonResponse, optionsResponse, CacheControl } from '../../lib/response';

export async function OPTIONS() {
  return optionsResponse();
}

export async function GET() {
  try {
    const response = await fetch(`https://api.lanyard.rest/v1/users/${env.discord.userId}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      throw new Error(`Lanyard API returned status ${response.status}`);
    }

    const data = await response.json();
    const status = data?.data?.discord_status;
    if (!status) {
      throw new Error('Unexpected Lanyard response structure');
    }

    return jsonResponse({ status }, { cache: CacheControl.NO_CACHE });
  } catch (error) {
    console.error('Discord status error:', error);
    return errorResponse('Discord status is unavailable', 502, error);
  }
}

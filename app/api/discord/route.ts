import { env } from '../../lib/env';
import { jsonResponse, optionsResponse, CacheControl } from '../../lib/response';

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
      console.error('Lanyard API error:', response.status);
      return jsonResponse({ status: 'offline' }, { cache: CacheControl.NO_CACHE });
    }

    const data = await response.json();

    return jsonResponse(
      { status: data.data?.discord_status || 'offline' },
      { cache: CacheControl.NO_CACHE }
    );
  } catch (error) {
    console.error('Discord status error:', error);
    return jsonResponse({ status: 'offline' }, { cache: CacheControl.NO_CACHE });
  }
}

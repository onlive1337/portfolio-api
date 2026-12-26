import { getPinnedRepos } from '../../lib/github';
import { errorResponse, jsonResponse, optionsResponse, CacheControl } from '../../lib/response';

export async function OPTIONS() {
  return optionsResponse();
}

export async function GET() {
  try {
    const repos = await getPinnedRepos();
    
    return jsonResponse(repos, { cache: CacheControl.LONG });
  } catch (error) {
    console.error('GitHub error:', error);
    return errorResponse('GitHub is unavailable', 502, error);
  }
}
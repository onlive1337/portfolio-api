import type { GithubResponse, GithubRepository } from '../types';
import { cache, CacheTTL } from './cache';
import { env } from './env';

const CACHE_KEY = 'github_repos';

export async function getPinnedRepos() {
  const cached = cache.get<ReturnType<typeof formatRepos>>(CACHE_KEY);
  if (cached) {
    return cached;
  }

  const query = `
    query {
      user(login: "${env.github.username}") {
        pinnedItems(first: 6, types: REPOSITORY) {
          nodes {
            ... on Repository {
              name
              description
              url
              stargazerCount
              primaryLanguage {
                name
              }
              repositoryTopics(first: 10) {
                nodes {
                  topic {
                    name
                  }
                }
              }
            }
          }
        }
      }
    }
  `;

  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    throw new Error('GitHub token not configured');
  }

  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      'Authorization': `bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query }),
    cache: 'no-store',
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    throw new Error(`GitHub API returned status ${response.status}`);
  }

  const { data } = (await response.json()) as GithubResponse;
  
  if (!data?.user?.pinnedItems?.nodes) {
    throw new Error('Unexpected GitHub response structure');
  }

  const repos = formatRepos(data.user.pinnedItems.nodes);

  cache.set(CACHE_KEY, repos, CacheTTL.LONG);

  return repos;
}

function formatRepos(nodes: GithubRepository[]) {
  return nodes.map((repo) => ({
    name: repo.name,
    description: repo.description,
    html_url: repo.url,
    stargazers_count: repo.stargazerCount,
    language: repo.primaryLanguage?.name ?? null,
    topics: repo.repositoryTopics.nodes.map(node => node.topic.name),
  }));
}
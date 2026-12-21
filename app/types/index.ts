export interface GithubRepository {
  name: string;
  description: string | null;
  url: string;
  stargazerCount: number;
  primaryLanguage: {
    name: string;
  } | null;
  repositoryTopics: {
    nodes: {
      topic: {
        name: string;
      };
    }[];
  };
}

export interface GithubResponse {
  data: {
    user: {
      pinnedItems: {
        nodes: GithubRepository[];
      };
    };
  };
}

export interface KoitoTrack {
  isPlaying: boolean;
  id?: number;
  name?: string;
  artist?: string;
  albumImageUrl?: string;
  url?: string;
  duration?: number;
  startedAt?: number;
  serverTime?: number;
}

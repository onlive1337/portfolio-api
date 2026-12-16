interface EnvConfig {
  steam: {
    apiKey: string;
    steamId: string;
  };
  github: {
    token: string;
    username: string;
  };
  discord: {
    userId: string;
  };
  koito: {
    url: string;
    publicUrl: string;
    apiKey?: string;
  };
}

function getEnvVar(name: string, required: boolean = true): string {
  const value = process.env[name];
  if (!value && required) {
    console.warn(`Warning: Missing environment variable: ${name}`);
    return '';
  }
  return value || '';
}

function loadConfig(): EnvConfig {
  return {
    steam: {
      apiKey: getEnvVar('STEAM_API_KEY'),
      steamId: getEnvVar('STEAM_ID'),
    },
    github: {
      token: getEnvVar('GITHUB_TOKEN'),
      username: 'onlive1337',
    },
    discord: {
      userId: '605732226201550892',
    },
    koito: {
      url: getEnvVar('KOITO_URL', false) || 'http://koito:4110',
      publicUrl: getEnvVar('KOITO_PUBLIC_URL', false) || 'https://music.onswix.me',
      apiKey: getEnvVar('KOITO_API_KEY', false),
    },
  };
}

export const env = loadConfig();

export function validateEnv(): { valid: boolean; missing: string[] } {
  const missing: string[] = [];

  const requiredVars = [
    'GITHUB_TOKEN',
    'STEAM_API_KEY',
    'STEAM_ID',
  ];

  for (const varName of requiredVars) {
    if (!process.env[varName]) {
      missing.push(varName);
    }
  }

  return {
    valid: missing.length === 0,
    missing,
  };
}

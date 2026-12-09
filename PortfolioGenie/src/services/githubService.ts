/*
 * Reads a user's public GitHub repositories (no API key needed).
 * We use it to learn the user's "coding style": the languages and
 * topics they use most. The AI uses this to write the About Me text.
 */

export interface GithubSummary {
  languages: string[];
  topics: string[];
  repos: string[];
}

interface GithubRepo {
  name: string;
  fork: boolean;
  language: string | null;
  topics?: string[];
}

/** Accepts "octocat", "@octocat" or "https://github.com/octocat". */
export function getGithubUsername(text: string): string {
  const match = text.match(/github\.com\/([^/\s]+)/i);
  const name = match ? match[1] : text.trim().replace(/^@/, "");
  return /^[a-z\d][a-z\d-]{0,38}$/i.test(name) ? name : "";
}

/** Returns null when there is no username or GitHub cannot be reached. */
export async function fetchGithubSummary(text: string): Promise<GithubSummary | null> {
  const username = getGithubUsername(text);
  if (!username) return null;

  try {
    const response = await fetch(
      `https://api.github.com/users/${username}/repos?per_page=30&sort=pushed`
    );
    if (!response.ok) return null;

    const allRepos = (await response.json()) as GithubRepo[];
    const repos = allRepos.filter((repo) => !repo.fork);
    if (repos.length === 0) return null;

    // Count how many repositories use each language
    const counts: Record<string, number> = {};
    for (const repo of repos) {
      if (repo.language) {
        counts[repo.language] = (counts[repo.language] || 0) + 1;
      }
    }
    const languages = Object.keys(counts)
      .sort((a, b) => counts[b] - counts[a])
      .slice(0, 4);

    const topics = Array.from(new Set(repos.flatMap((repo) => repo.topics ?? []))).slice(0, 6);

    return { languages, topics, repos: repos.slice(0, 5).map((repo) => repo.name) };
  } catch {
    return null;
  }
}

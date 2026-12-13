
'use strict';

const API = 'https://api.github.com';

async function request(endpoint) {
  const response = await fetch(`${API}${endpoint}`, {
    headers: {
      'Accept': 'application/vnd.github+json',
      'User-Agent': 'TKD-Net-Arena'
    },
    signal: AbortSignal.timeout(10000)
  });

  if (!response.ok) {
    const error = new Error(`GitHub API returned ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return response.json();
}

async function getUser(username) {
  if (!/^[a-zA-Z0-9-]{1,39}$/.test(username)) {
    throw new Error('Invalid GitHub username');
  }

  const user = await request(`/users/${encodeURIComponent(username)}`);

  return {
    username: user.login,
    name: user.name,
    avatar: user.avatar_url,
    profile: user.html_url,
    bio: user.bio,
    publicRepos: user.public_repos,
    followers: user.followers,
    following: user.following,
    createdAt: user.created_at
  };
}

async function getRepository(owner, repo) {
  if (
    !/^[a-zA-Z0-9-]{1,39}$/.test(owner) ||
    !/^[a-zA-Z0-9._-]{1,100}$/.test(repo)
  ) {
    throw new Error('Invalid repository name');
  }

  const data = await request(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`
  );

  return {
    name: data.full_name,
    description: data.description,
    url: data.html_url,
    stars: data.stargazers_count,
    forks: data.forks_count,
    openIssues: data.open_issues_count,
    language: data.language,
    updatedAt: data.updated_at
  };
}

async function getRecentActivity(owner, repo) {
  if (
    !/^[a-zA-Z0-9-]{1,39}$/.test(owner) ||
    !/^[a-zA-Z0-9._-]{1,100}$/.test(repo)
  ) {
    throw new Error('Invalid repository name');
  }

  const events = await request(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/events?per_page=10`
  );

  return events.map(event => ({
    type: event.type,
    actor: event.actor.login,
    date: event.created_at
  }));
}

module.exports = {
  getUser,
  getRepository,
  getRecentActivity
};

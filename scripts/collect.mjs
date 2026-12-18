// Collects the activity behind the service report from the GitHub GraphQL API.
// Most of the work lives in private repositories, so this needs a token that can read them
// (classic PAT with `repo` and `read:org`, or the GitHub CLI token locally).
// The snapshot it returns holds aggregates only: product lines, months and languages,
// never repository names, so an unnamed private repository stays unnamed.
import { lineForRepo } from './lib.mjs';

const API = 'https://api.github.com/graphql';

async function gql(token, query, variables = {}) {
  const res = await fetch(API, {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-cards' },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`GitHub API answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const json = await res.json();
  if (json.errors?.length) throw new Error(`GitHub API error: ${json.errors.map((e) => e.message).join('; ')}`);
  return json.data;
}

function windowMonths(now) {
  const months = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    months.push(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`);
  }
  return months;
}

const REPOS = `query($cursor: String, $id: ID!, $since: GitTimestamp!) {
  viewer {
    repositories(first: 50, after: $cursor, isFork: false,
      ownerAffiliations: [OWNER, ORGANIZATION_MEMBER, COLLABORATOR]) {
      pageInfo { hasNextPage endCursor }
      nodes {
        name isPrivate createdAt
        owner { login }
        languages(first: 20, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name } } }
        defaultBranchRef { target { ... on Commit {
          recent: history(author: { id: $id }, since: $since) { totalCount }
          ever: history(author: { id: $id }) { totalCount }
        } } }
      }
    }
  }
}`;

const COMMITS = `query($owner: String!, $name: String!, $id: ID!, $since: GitTimestamp!, $cursor: String) {
  repository(owner: $owner, name: $name) {
    defaultBranchRef { target { ... on Commit {
      history(author: { id: $id }, since: $since, first: 100, after: $cursor) {
        pageInfo { hasNextPage endCursor }
        nodes { committedDate }
      }
    } } }
  }
}`;

const PULLS = `query($q: String!, $cursor: String) {
  search(query: $q, type: ISSUE, first: 100, after: $cursor) {
    issueCount
    pageInfo { hasNextPage endCursor }
    nodes { ... on PullRequest { mergedAt } }
  }
}`;

export async function collect(token, now = new Date()) {
  const { viewer } = await gql(token, 'query { viewer { login id } }');
  const months = windowMonths(now);
  const since = `${months[0]}-01T00:00:00Z`;
  const monthOf = (iso) => iso.slice(0, 7);

  // Repositories: everything the account owns, plus organization or shared repositories
  // it has actually committed to.
  const repos = [];
  let cursor = null;
  do {
    const data = await gql(token, REPOS, { cursor, id: viewer.id, since });
    const page = data.viewer.repositories;
    for (const r of page.nodes) {
      const target = r.defaultBranchRef?.target;
      const owned = r.owner.login.toLowerCase() === viewer.login.toLowerCase();
      if (!owned && !(target?.ever?.totalCount > 0)) continue;
      repos.push({ ...r, recent: target?.recent?.totalCount ?? 0 });
    }
    cursor = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
  } while (cursor);

  // Commits on default branches inside the window, by month and product line.
  const commitsByMonth = Object.fromEntries(months.map((m) => [m, {}]));
  const activeDays = new Set();
  for (const r of repos.filter((x) => x.recent > 0)) {
    const line = lineForRepo(r.name);
    let after = null;
    do {
      const data = await gql(token, COMMITS, { owner: r.owner.login, name: r.name, id: viewer.id, since, cursor: after });
      const history = data.repository.defaultBranchRef.target.history;
      for (const c of history.nodes) {
        const m = monthOf(c.committedDate);
        if (!commitsByMonth[m]) continue;
        commitsByMonth[m][line] = (commitsByMonth[m][line] ?? 0) + 1;
        activeDays.add(c.committedDate.slice(0, 10));
      }
      after = history.pageInfo.hasNextPage ? history.pageInfo.endCursor : null;
    } while (after);
  }

  // Pull requests merged inside the window, across every repository the token can see.
  const prsByMonth = Object.fromEntries(months.map((m) => [m, 0]));
  const q = `author:${viewer.login} is:pr is:merged merged:>=${since.slice(0, 10)}`;
  cursor = null;
  do {
    const data = await gql(token, PULLS, { q, cursor });
    for (const pr of data.search.nodes) {
      const m = pr.mergedAt && monthOf(pr.mergedAt);
      if (m && m in prsByMonth) prsByMonth[m] += 1;
    }
    cursor = data.search.pageInfo.hasNextPage ? data.search.pageInfo.endCursor : null;
  } while (cursor);

  const daysByMonth = Object.fromEntries(months.map((m) => [m, 0]));
  for (const d of activeDays) if (daysByMonth[d.slice(0, 7)] !== undefined) daysByMonth[d.slice(0, 7)] += 1;

  const reposByMonth = months.map((m) => repos.filter((r) => monthOf(r.createdAt) <= m).length);

  const bytes = new Map();
  for (const r of repos) {
    for (const e of r.languages.edges) bytes.set(e.node.name, (bytes.get(e.node.name) ?? 0) + e.size);
  }
  const totalBytes = [...bytes.values()].reduce((a, b) => a + b, 0) || 1;
  const languages = [...bytes.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, size]) => ({ name, share: Math.round((size / totalBytes) * 1000) / 10 }));

  const sum = (arr) => arr.reduce((a, b) => a + b, 0);
  const commitSeries = months.map((m) => ({ month: m, byLine: commitsByMonth[m] }));

  return {
    login: viewer.login,
    generatedAt: now.toISOString(),
    months,
    commits: {
      total: sum(commitSeries.map((x) => sum(Object.values(x.byLine)))),
      byMonth: commitSeries,
    },
    pullRequests: { total: sum(Object.values(prsByMonth)), byMonth: months.map((m) => prsByMonth[m]) },
    activeDays: { total: activeDays.size, byMonth: months.map((m) => daysByMonth[m]) },
    repositories: {
      total: repos.length,
      private: repos.filter((r) => r.isPrivate).length,
      byMonth: reposByMonth,
    },
    languages,
  };
}

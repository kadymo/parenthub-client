const SONAR_URL = process.env.SONAR_HOST_URL;
const SONAR_TOKEN = process.env.SONAR_TOKEN;

const GITLAB_TOKEN = process.env.GITLAB_TOKEN;
const PROJECT_ID = process.env.CI_PROJECT_ID;
const MR_IID = process.env.CI_MERGE_REQUEST_IID;
const CI_COMMIT_REF_NAME = process.env.CI_COMMIT_REF_NAME;

const PROJECT_KEY = 'parenthub-front';

const BOT_MARKER = '<!-- SONAR_MR_BOT -->';

if (!MR_IID) {
  console.log('Not an MR pipeline. Skipping.');
  process.exit(0);
}

const authHeader = {
  Authorization: `Basic ${Buffer.from(
      `${SONAR_TOKEN}:`
  ).toString('base64')}`,
};

async function getSonarIssues() {
  const url =
      `${SONAR_URL}/api/issues/search?` +
      `componentKeys=${PROJECT_KEY}` +
      `&resolved=false` +
      `&pullRequest=${MR_IID}` +
      `&ps=100`;

  const res = await fetch(url, {
    headers: authHeader,
  });

  const text = await res.text();

  if (!res.ok) {
    console.error('SonarQube Issues API error:', res.status, text);
    throw new Error('Failed to fetch Sonar issues');
  }

  return JSON.parse(text).issues || [];
}

async function getQualityGate() {
  const url =
      `${SONAR_URL}/api/qualitygates/project_status?` +
      `projectKey=${PROJECT_KEY}` +
      `&pullRequest=${MR_IID}`;

  const res = await fetch(url, {
    headers: authHeader,
  });

  const text = await res.text();

  if (!res.ok) {
    console.error('SonarQube Quality Gate API error:', res.status, text);
    throw new Error('Failed to fetch quality gate');
  }

  return JSON.parse(text).projectStatus;
}

function groupByFile(issues) {
  const grouped = {};

  for (const issue of issues) {
    const file = issue.component;

    if (!grouped[file]) {
      grouped[file] = [];
    }

    grouped[file].push(issue);
  }

  return grouped;
}

function prettifyMetric(metricKey) {
  const map = {
    coverage: 'Coverage',
    duplicated_lines_density: 'Duplicated Lines',
    bugs: 'Bugs',
    vulnerabilities: 'Vulnerabilities',
    code_smells: 'Code Smells',
    reliability_rating: 'Reliability',
    security_rating: 'Security',
    sqale_rating: 'Maintainability',
    security_hotspots_reviewed: 'Security Hotspots',
  };

  return map[metricKey] || metricKey;
}

function formatComment(issues, qualityGate) {
  const gateFailed = qualityGate.status === 'ERROR';

  const failedConditions = qualityGate.conditions.filter(
      (condition) => condition.status === 'ERROR'
  );

  const criticalIssues = issues.filter((issue) =>
      ['BLOCKER', 'CRITICAL'].includes(issue.severity)
  );

  let body = `${BOT_MARKER}
## ${gateFailed ? '❌' : '✅'} Sonar Report

### Quality Gate: **${
      gateFailed ? 'FAILED' : 'PASSED'
  }**

`;

  if (failedConditions.length > 0) {
    body += `### 🚨 Failed Quality Checks

| Metric | Actual | Expected |
|--------|--------|----------|
`;

    failedConditions.forEach((condition) => {
      body += `| ${prettifyMetric(
          condition.metricKey
      )} | ${condition.actualValue ?? '-'} | ${
          condition.errorThreshold ?? '-'
      } |\n`;
    });

    body += `\n---\n\n`;
  }

  body += `### Severity Summary

| Severity | Count |
|----------|-------|
| 🔴 BLOCKER | ${
      criticalIssues.filter((i) => i.severity === 'BLOCKER').length
  } |
| 🟠 CRITICAL | ${
      criticalIssues.filter((i) => i.severity === 'CRITICAL').length
  } |

`;

  if (criticalIssues.length === 0) {
    body += `🎉 **No blocker or critical issues found**\n\n`;
  } else {
    body += `---

### 🚨 Critical Issues Found (${criticalIssues.length})

`;

    const grouped = groupByFile(criticalIssues);

    for (const file in grouped) {
      const fileIssues = grouped[file];

      body += `<details>
<summary>📄 <strong>${file}</strong> (${fileIssues.length} issues)</summary>

`;

      fileIssues.forEach((issue) => {
        const icon =
            issue.severity === 'BLOCKER' ? '🔴' : '🟠';

        body += `- ${icon} **${issue.severity}** — ${issue.message}\n`;
      });

      body += `
</details>

`;
    }
  }

  body += `---

🔗 [View full report in SonarQube](${SONAR_URL}/dashboard?id=${PROJECT_KEY}&pullRequest=${MR_IID})
`;

  return body;
}

async function getExistingComment() {
  const url = `https://gitlab.com/api/v4/projects/${PROJECT_ID}/merge_requests/${MR_IID}/notes`;

  const res = await fetch(url, {
    headers: {
      'PRIVATE-TOKEN': GITLAB_TOKEN,
    },
  });

  const text = await res.text();

  if (!res.ok) {
    console.error('GitLab API error:', res.status, text);
    throw new Error('Failed to fetch MR notes');
  }

  const notes = JSON.parse(text);

  return notes.find((note) =>
      note.body.includes(BOT_MARKER)
  );
}

async function createComment(body) {
  const url = `https://gitlab.com/api/v4/projects/${PROJECT_ID}/merge_requests/${MR_IID}/notes`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'PRIVATE-TOKEN': GITLAB_TOKEN,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ body }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(
        `Failed to create comment: ${res.status} ${text}`
    );
  }
}

async function updateComment(noteId, body) {
  const url = `https://gitlab.com/api/v4/projects/${PROJECT_ID}/merge_requests/${MR_IID}/notes/${noteId}`;

  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      'PRIVATE-TOKEN': GITLAB_TOKEN,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ body }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(
        `Failed to update comment: ${res.status} ${text}`
    );
  }
}

async function finalBody(body) {
  try {
    const theme = 'cat';
    const url = `https://g.tenor.com/v1/search?q=${theme}&key=LIVDSRZULELA&limit=20`;

    const response = await fetch(url);
    const data = await response.json();

    if (!data.results || data.results.length === 0) {
      return body;
    }

    const randomIndex = Math.floor(
        Math.random() * data.results.length
    );

    const gifUrl =
        data.results[randomIndex]?.media?.[0]?.gif?.url;

    if (!gifUrl) {
      return body;
    }

    return `${body}

---

![cat gif](${gifUrl})
`;
  } catch (e) {
    console.error('GIF error:', e);
    return body;
  }
}

(async () => {
  try {
    console.log('Fetching SonarQube analysis...');

    const [issues, qualityGate] = await Promise.all([
      getSonarIssues(),
      getQualityGate(),
    ]);

    const body = formatComment(
        issues,
        qualityGate
    );

    const bodyWithCat = await finalBody(body);

    const existing = await getExistingComment();

    if (existing) {
      console.log('Updating existing MR comment...');
      await updateComment(existing.id, bodyWithCat);
    } else {
      console.log('Creating new MR comment...');
      await createComment(bodyWithCat);
    }

    console.log('Done.');
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
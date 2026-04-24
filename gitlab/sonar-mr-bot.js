const SONAR_URL = process.env.SONAR_HOST_URL;
const SONAR_TOKEN = process.env.SONAR_TOKEN;

const GITLAB_TOKEN = process.env.GITLAB_TOKEN;
const PROJECT_ID = process.env.CI_PROJECT_ID;
const MR_IID = process.env.CI_MERGE_REQUEST_IID;

const PROJECT_KEY = "jala-university1_cohort-4_PT.CO.CSSD-245.GA.T1.26.M2_SB_equipe-3_server_2eba5f94-7cb7-4905-87ce-c353e92d37da";

const BOT_MARKER = "<!-- SONAR_MR_BOT -->";

if (!MR_IID) {
    console.log("Not an MR pipeline. Skipping.");
    process.exit(0);
}

async function getSonarIssues() {
    const url = `${SONAR_URL}/api/issues/search?componentKeys=${PROJECT_KEY}&resolved=false&ps=100`;

    const res = await fetch(url, {
        headers: {
            Authorization: `Basic ${Buffer.from(`${SONAR_TOKEN}:`).toString("base64")}`,
        },
    });

    const text = await res.text();

    if (!res.ok) {
        console.error("SonarQube API error:", res.status, text);
        throw new Error("Failed to fetch Sonar issues");
    }

    const data = JSON.parse(text);
    return data.issues;
}

function groupByFile(issues) {
    const grouped = {};

    for (const issue of issues) {
        const file = issue.component;
        if (!grouped[file]) grouped[file] = [];
        grouped[file].push(issue);
    }

    return grouped;
}

function formatComment(issues) {
    const total = issues.length;

    if (total === 0) {
        return `${BOT_MARKER}
## ✅ Sonar Report

🎉 **No critical or blocker issues found**

[🔍 View full report](${SONAR_URL}/project/issues?id=${PROJECT_KEY})
`;
    }

    const grouped = groupByFile(issues);

    let body = `${BOT_MARKER}
## 🚨 Sonar Report

**${total} critical issues found**

| Severity | Count |
|----------|-------|
| 🔴 BLOCKER | ${issues.filter(i => i.severity === "BLOCKER").length} |
| 🟠 CRITICAL | ${issues.filter(i => i.severity === "CRITICAL").length} |

---

`;

    for (const file in grouped) {
        const fileIssues = grouped[file];

        body += `<details>
<summary>📄 <strong>${file}</strong> (${fileIssues.length} issues)</summary>

`;

        fileIssues.forEach((issue) => {
            const icon =
                issue.severity === "BLOCKER" ? "🔴" : "🟠";

            body += `- ${icon} **${issue.severity}** — ${issue.message}\n`;
        });

        body += `
</details>

`;
    }

    body += `---

🔗 [View full report in SonarQube](${SONAR_URL}/project/issues?id=${PROJECT_KEY})
`;

    return body;
}

async function getExistingComment() {
    const url = `https://gitlab.com/api/v4/projects/${PROJECT_ID}/merge_requests/${MR_IID}/notes`;

    const res = await fetch(url, {
        headers: {
            "PRIVATE-TOKEN": GITLAB_TOKEN,
        },
    });

    const text = await res.text(); // ✅ define it here

    if (!res.ok) {
        console.error("GitLab API error:", res.status, text);
        throw new Error("Failed to fetch MR notes");
    }

    const notes = JSON.parse(text); // ✅ reuse same body
    return notes.find((note) => note.body.includes(BOT_MARKER));
}

async function createComment(body) {
    const url = `https://gitlab.com/api/v4/projects/${PROJECT_ID}/merge_requests/${MR_IID}/notes`;

    await fetch(url, {
        method: "POST",
        headers: {
            "PRIVATE-TOKEN": GITLAB_TOKEN,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ body }),
    });
}

async function updateComment(noteId, body) {
    const url = `https://gitlab.com/api/v4/projects/${PROJECT_ID}/merge_requests/${MR_IID}/notes/${noteId}`;

    await fetch(url, {
        method: "PUT",
        headers: {
            "PRIVATE-TOKEN": GITLAB_TOKEN,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ body }),
    });
}

async function finalBody(body) {
    try {
        const theme = "cat";
        const url = `https://g.tenor.com/v1/search?q=${theme}&key=LIVDSRZULELA&limit=20`;

        const response = await fetch(url);
        const data = await response.json();

        if (!data.results || data.results.length === 0) {
            return body;
        }

        const randomIndex = Math.floor(Math.random() * data.results.length);
        const gifUrl = data.results[randomIndex]?.media?.[0]?.gif?.url;

        if (!gifUrl) return body;

        return `${body}

---

![cat gif](${gifUrl})
`;
    } catch (e) {
        console.error("GIF error:", e);
        return body;
    }
}

(async () => {
    try {
        const issues = await getSonarIssues();

        const filtered = issues.filter((i) =>
            ["BLOCKER", "CRITICAL"].includes(i.severity)
        );

        const body = formatComment(filtered);
        const bodyWithCat = await finalBody(body);

        const existing = await getExistingComment();

        if (existing) {
            console.log("Updating existing MR comment...");
            await updateComment(existing.id, bodyWithCat);
        } else {
            console.log("Creating new MR comment...");
            await createComment(bodyWithCat);
        }

        console.log("Done.");
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
})();
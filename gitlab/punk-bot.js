const GITLAB_TOKEN = process.env.GITLAB_TOKEN;
const PROJECT_ID = process.env.CI_PROJECT_ID;
const MR_IID = process.env.CI_MERGE_REQUEST_IID;

const BOT_MARKER = '<!-- RANDOM_REVIEW_BOT -->';

if (!MR_IID) {
    console.log('Not an MR pipeline. Skipping.');
    process.exit(0);
}

const COMMENTS = [
    'Esse trecho me deixou pensativo 🤔',
    'Parece bom, mas meu instinto de máquina ficou desconfiado',
    'Curioso… já considerou outra abordagem aqui?',
    'Esse código passou na vibe check ✅',
    'Gostei desse trecho. Tem personalidade.',
    'Aqui mora um possível bug… ou talvez não 👀',
    'Não sei explicar, mas esse trecho tem energia de sexta às 18h',
    'Talvez valha uma segunda olhada aqui',
    'Código limpo. Meu gato aprovaria 🐈',
    'Interessante… isso já foi testado em produção “sem querer”?',
    'Esse trecho parece importante. Estou observando 👁️',
    'Isso aqui tem potencial para virar lore do projeto',
];

async function gitlabFetch(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            'PRIVATE-TOKEN': GITLAB_TOKEN,
            'Content-Type': 'application/json',
            ...(options.headers || {}),
        },
    });

    const text = await response.text();

    if (!response.ok) {
        throw new Error(
            `GitLab API error (${response.status}): ${text}`
        );
    }

    return text ? JSON.parse(text) : null;
}

function randomItem(array) {
    return array[Math.floor(Math.random() * array.length)];
}

async function getMR() {
    const url = `https://gitlab.com/api/v4/projects/${PROJECT_ID}/merge_requests/${MR_IID}`;

    return await gitlabFetch(url);
}

async function getMRChanges() {
    const url = `https://gitlab.com/api/v4/projects/${PROJECT_ID}/merge_requests/${MR_IID}/changes`;

    return await gitlabFetch(url);
}

function getAddedLines(change) {
    const lines = change.diff.split('\n');

    const added = [];
    let newLine = 0;

    for (const line of lines) {
        const match = line.match(
            /^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/
        );

        if (match) {
            newLine = parseInt(match[1], 10);
            continue;
        }

        if (line.startsWith('+') && !line.startsWith('+++')) {
            added.push({
                content: line.substring(1).trim(),
                lineNumber: newLine,
            });

            newLine++;
            continue;
        }

        if (!line.startsWith('-')) {
            newLine++;
        }
    }

    return added;
}

async function getRandomGif() {
    try {
        const theme = 'cat';
        const url = `https://g.tenor.com/v1/search?q=${theme}&key=LIVDSRZULELA&limit=20`;

        const response = await fetch(url);
        const data = await response.json();

        if (!data.results?.length) {
            return null;
        }

        const randomIndex = Math.floor(
            Math.random() * data.results.length
        );

        return (
            data.results[randomIndex]?.media?.[0]?.gif?.url ??
            null
        );
    } catch (error) {
        console.error('GIF error:', error);
        return null;
    }
}

async function createDiscussion(
    change,
    diffRefs,
    line,
    body
) {
    const url = `https://gitlab.com/api/v4/projects/${PROJECT_ID}/merge_requests/${MR_IID}/discussions`;

    const payload = {
        body: `${BOT_MARKER}\n${body}`,
        position: {
            position_type: 'text',
            base_sha: diffRefs.base_sha,
            start_sha: diffRefs.start_sha,
            head_sha: diffRefs.head_sha,
            old_path: change.old_path,
            new_path: change.new_path,
            new_line: line,
        },
    };

    try {
        await gitlabFetch(url, {
            method: 'POST',
            body: JSON.stringify(payload),
        });

        console.log(
            `Commented ${change.new_path}:${line}`
        );
    } catch (error) {
        console.error(
            `Failed on ${change.new_path}:${line}`,
            error.message
        );
    }
}

async function main() {
    const [mr, mrChanges] = await Promise.all([
        getMR(),
        getMRChanges(),
    ]);

    const diffRefs = mr.diff_refs;

    if (!diffRefs) {
        throw new Error(
            'Could not get MR diff_refs'
        );
    }

    const codeFiles = mrChanges.changes.filter(
        (change) =>
            /\.(js|jsx|ts|tsx)$/.test(change.new_path)
    );

    if (codeFiles.length === 0) {
        console.log('No code files changed.');
        return;
    }

    const shuffled = [...codeFiles].sort(
        () => Math.random() - 0.5
    );

    const selectedFiles = shuffled.slice(0, 3);

    for (const file of selectedFiles) {
        const addedLines = getAddedLines(file);

        if (addedLines.length === 0) {
            continue;
        }

        const randomLine =
            randomItem(addedLines);

        const comment =
            randomItem(COMMENTS);

        const gifUrl =
            await getRandomGif();

        const body = `## 🤖 Punk Review

${comment}

\`\`\`
${randomLine.content}
\`\`\`

${
            gifUrl
                ? `![punk cat gif](${gifUrl})`
                : ''
        }
`;

        await createDiscussion(
            file,
            diffRefs,
            randomLine.lineNumber,
            body
        );
    }

    console.log('Punk bot finished.');
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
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
    'Não sei explicar, mas esse trecho tem energia de sexta-feira às 18h',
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

function getRandomItem(array) {
    return array[Math.floor(Math.random() * array.length)];
}

async function getMRChanges() {
    const url = `https://gitlab.com/api/v4/projects/${PROJECT_ID}/merge_requests/${MR_IID}/changes`;

    return await gitlabFetch(url);
}

function extractRandomLine(change) {
    const diffLines = change.diff
        .split('\n')
        .filter(
            (line) =>
                line.startsWith('+') &&
                !line.startsWith('+++') &&
                line.trim() !== '+'
        );

    if (diffLines.length === 0) {
        return null;
    }

    const randomLine =
        diffLines[Math.floor(Math.random() * diffLines.length)];

    return randomLine.substring(1).trim();
}

async function createDiscussion(change, body) {
    const url = `https://gitlab.com/api/v4/projects/${PROJECT_ID}/merge_requests/${MR_IID}/discussions`;

    const payload = {
        body: `${BOT_MARKER}\n${body}`,
        position: {
            position_type: 'text',
            base_sha: change.diff_refs.base_sha,
            start_sha: change.diff_refs.start_sha,
            head_sha: change.diff_refs.head_sha,
            new_path: change.new_path,
            old_path: change.old_path,
            new_line: 1,
        },
    };

    try {
        await gitlabFetch(url, {
            method: 'POST',
            body: JSON.stringify(payload),
        });

        console.log(`Comment added to ${change.new_path}`);
    } catch (error) {
        console.error(
            `Failed to comment on ${change.new_path}:`,
            error.message
        );
    }
}

async function main() {
    const mr = await getMRChanges();

    const validChanges = mr.changes.filter(
        (change) =>
            change.new_path.endsWith('.ts') ||
            change.new_path.endsWith('.tsx') ||
            change.new_path.endsWith('.js') ||
            change.new_path.endsWith('.jsx')
    );

    if (validChanges.length === 0) {
        console.log('No valid code files found.');
        return;
    }

    const numberOfComments = Math.min(
        3,
        validChanges.length
    );

    const shuffled = [...validChanges].sort(
        () => Math.random() - 0.5
    );

    const selectedChanges = shuffled.slice(
        0,
        numberOfComments
    );

    for (const change of selectedChanges) {
        const randomCode = extractRandomLine(change);

        if (!randomCode) {
            continue;
        }

        const comment = getRandomItem(COMMENTS);

        const body = `💬 **Random Review Bot**

${comment}

\`\`\`
${randomCode}
\`\`\`
`;

        await createDiscussion(change, body);
    }

    console.log('Random review completed.');
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
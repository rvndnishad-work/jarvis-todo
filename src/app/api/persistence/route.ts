import { NextResponse } from 'next/server';

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const REPO_OWNER = 'rvndnishad-work';
const REPO_NAME = 'jarvis-todo';
const FILE_PATH = 'public/tasks.md';

export async function POST(request: Request) {
  try {
    const { content, message } = await request.json();

    if (!GITHUB_TOKEN) {
      return NextResponse.json({ error: 'GITHUB_TOKEN not configured' }, { status: 500 });
    }

    // 1. Get the current file SHA (required for updating)
    const getUrl = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${FILE_PATH}`;
    const getRes = await fetch(getUrl, {
      headers: { Authorization: `token ${GITHUB_TOKEN}` },
    });
    
    let sha = '';
    if (getRes.status === 200) {
      const data = await getRes.json();
      sha = data.sha;
    }

    // 2. Push update
    const putRes = await fetch(getUrl, {
      method: 'PUT',
      headers: {
        Authorization: `token ${GITHUB_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: message || 'Update tasks via Jarvis Todo',
        content: Buffer.from(content).toString('base64'),
        sha: sha || undefined,
        branch: 'main'
      }),
    });

    const result = await putRes.json();
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

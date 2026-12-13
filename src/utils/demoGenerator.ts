/**
 * Generates a crisp, realistic high-DPI developer screenshot containing
 * FAKE sensitive values (API keys, GitHub token, email, phone, IP, order ID)
 * so first-time visitors can experience SnapShield's auto-redaction in 1 click.
 */
export function generateDemoScreenshot(): string {
  const width = 1040;
  const height = 640;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Editor dark background
  ctx.fillStyle = '#0d1117';
  ctx.fillRect(0, 0, width, height);

  // Left sidebar
  ctx.fillStyle = '#090d13';
  ctx.fillRect(0, 0, 210, height);
  ctx.strokeStyle = '#21262d';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(210, 0);
  ctx.lineTo(210, height);
  ctx.stroke();

  // Sidebar items
  ctx.fillStyle = '#8b949e';
  ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('EXPLORER', 22, 34);

  const files = [
    { name: 'src/', color: '#8b949e', active: false },
    { name: '  api/client.ts', color: '#8b949e', active: false },
    { name: '  utils/auth.ts', color: '#8b949e', active: false },
    { name: '.env.local', color: '#f0f6fc', active: true },
    { name: 'deploy.log', color: '#8b949e', active: false },
    { name: 'package.json', color: '#8b949e', active: false },
  ];

  files.forEach((f, idx) => {
    const y = 66 + idx * 32;
    if (f.active) {
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(10, y - 19, 190, 28);
      ctx.fillStyle = '#6366f1';
      ctx.fillRect(10, y - 19, 3, 28);
    }
    ctx.fillStyle = f.color;
    ctx.font = f.active
      ? '600 14px ui-monospace, SFMono-Regular, Menlo, monospace'
      : '14px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(f.name, 24, y);
  });

  // Top tab bar
  ctx.fillStyle = '#161b22';
  ctx.fillRect(211, 0, width - 211, 42);
  ctx.fillStyle = '#0d1117';
  ctx.fillRect(211, 0, 150, 42);
  ctx.fillStyle = '#6366f1';
  ctx.fillRect(211, 0, 150, 2);
  ctx.fillStyle = '#f0f6fc';
  ctx.font = '500 14px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('.env.local', 240, 26);

  // Code lines (large, crisp monospace so local OCR reads every character cleanly!)
  const lines: Array<{ parts: Array<{ text: string; color: string }> }> = [
    { parts: [{ text: '# Production AI & Payment Config (DO NOT SHARE)', color: '#6e7681' }] },
    {
      parts: [
        { text: 'OPENAI_API_KEY=', color: '#79c0ff' },
        { text: 'sk-proj-9kX2mP7qR4vL8nW3zY6bF1tH', color: '#a5d6ff' },
      ],
    },
    {
      parts: [
        { text: 'GITHUB_TOKEN=', color: '#79c0ff' },
        { text: 'ghp_8aB4cD9eF2gH6jK1mN5pQ7rS', color: '#a5d6ff' },
      ],
    },
    {
      parts: [
        { text: 'ADMIN_EMAIL=', color: '#79c0ff' },
        { text: 'alex.chen@acme-cloud.io', color: '#7ee787' },
      ],
    },
    {
      parts: [
        { text: 'ONCALL_PHONE=', color: '#79c0ff' },
        { text: '138-8888-6666', color: '#ffa657' },
      ],
    },
    {
      parts: [
        { text: 'DB_PRIMARY_HOST=', color: '#79c0ff' },
        { text: '192.168.10.42:5432', color: '#d2a8ff' },
      ],
    },
    {
      parts: [
        { text: 'LAST_INVOICE=', color: '#79c0ff' },
        { text: 'ORD-20261214-9821', color: '#f2cc60' },
      ],
    },
  ];

  const startX = 276;
  let currentY = 92;
  const lineHeight = 38;

  lines.forEach((line, idx) => {
    // Line number
    ctx.fillStyle = '#484f58';
    ctx.font = '15px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(String(idx + 1).padStart(2, ' '), 234, currentY);

    let x = startX;
    ctx.font = '500 18px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    for (const part of line.parts) {
      ctx.fillStyle = part.color;
      ctx.fillText(part.text, x, currentY);
      x += ctx.measureText(part.text).width;
    }
    currentY += lineHeight;
  });

  // Terminal panel at bottom
  const termTop = 395;
  ctx.fillStyle = '#090d13';
  ctx.fillRect(211, termTop, width - 211, height - termTop);
  ctx.strokeStyle = '#21262d';
  ctx.beginPath();
  ctx.moveTo(211, termTop);
  ctx.lineTo(width, termTop);
  ctx.stroke();

  ctx.fillStyle = '#8b949e';
  ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('TERMINAL — zsh', 236, termTop + 28);

  const termLines = [
    { text: '$ curl -H "Authorization: Bearer sk-live-77a9b2c4d6e8f0" https://api.acme.io/v1/health', color: '#e6edf3' },
    { text: '[INFO] Connected to cluster node 10.0.4.18 (latency: 14ms)', color: '#7ee787' },
    { text: '[WARN] Rate limit alert sent to devops@acme-cloud.io', color: '#f2cc60' },
    { text: '[OK]   Deployment v2.4.0 verified successfully.', color: '#58a6ff' },
  ];

  ctx.font = '16px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
  termLines.forEach((tl, idx) => {
    ctx.fillStyle = tl.color;
    ctx.fillText(tl.text, 236, termTop + 70 + idx * 36);
  });

  return canvas.toDataURL('image/png');
}

import type { Activity } from './types';

export function exportAsCSV(activities: Activity[]): void {
  const header = 'Title,Start,End,Row,Color,Milestone\n';
  const body = activities
    .map(
      (a) =>
        `"${a.title}",${new Date(a.startDate).toISOString()},${new Date(a.endDate).toISOString()},${a.row},"${a.color}",${a.isMilestone}`,
    )
    .join('\n');
  const csv = header + body;
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `schedule-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export async function exportAsPNG(element: HTMLElement): Promise<void> {
  const canvas = document.createElement('canvas');
  const rect = element.getBoundingClientRect();
  const scale = 2;
  canvas.width = rect.width * scale;
  canvas.height = rect.height * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const data = new XMLSerializer().serializeToString(element);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${rect.width * scale}" height="${rect.height * scale}">
    <foreignObject width="100%" height="100%" style="transform:scale(${scale});transform-origin:0 0">
      ${data}
    </foreignObject>
  </svg>`;

  const img = new Image();
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  await new Promise<void>((resolve) => {
    img.onload = () => {
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      const link = document.createElement('a');
      link.download = `schedule-${new Date().toISOString().slice(0, 10)}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      resolve();
    };
    img.src = url;
  });
}

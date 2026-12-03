const paths: Record<string, string> = {
  leadership: 'M2 7l5 4 5-8 5 8 5-4-3 14H5L2 7Z',
  marketing: 'M3 9v6l16 5V4L3 9Zm0 0H1v6h2m4 1 2 6h4l-2-5',
  management: 'm2 7 10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5',
  finance: 'M21 5c0 2-4 3-9 3S3 7 3 5s4-3 9-3 9 1 9 3ZM3 5v14c0 2 4 3 9 3s9-1 9-3V5M3 12c0 2 4 3 9 3s9-1 9-3',
  fulfillment: 'm1 10 5-6 4 3 4-2 9 7-5 9-5-3-3 2-8-7 3-4m4-2-3 4 4 4 3-3 6 5m-6-4 5 5',
  conversion: 'M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm8-7a4 4 0 0 1 0 8M1 22v-4c0-6 14-6 14 0v4m3-8c4 0 5 2 5 4v4',
  generation: 'M4 3h5v11c0 5 6 5 6 0V3h5v11c0 12-16 12-16 0V3Zm0 6h5m6 0h5',
}

export function ProgramSystemIcon({ id, className }: { id: string; className?: string }) {
  const path = paths[id]
  if (!path) return null
  return <svg className={className} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>
}

'use client';

import { DownloadIcon } from './Icons';

/** Opens the browser print dialog, which is also how a certificate is saved as PDF. */
export default function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="btn-primary">
      <DownloadIcon width={16} height={16} />
      {label}
    </button>
  );
}

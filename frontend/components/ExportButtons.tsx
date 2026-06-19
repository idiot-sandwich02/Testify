'use client';

import api from '@/lib/api';

function downloadBlob(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export default function ExportButtons({ id }: { id: number }) {
  async function exportFile(type: 'pdf' | 'csv') {
    const response = await api.get(`/exports/testcases/${id}/${type}/`, {
      responseType: 'blob',
    });
    downloadBlob(response.data, `testcase-${id}.${type}`);
  }

  return (
    <div className="flex gap-3">
      <button onClick={() => exportFile('pdf')} className="app-button-secondary px-4 py-2 text-sm" type="button">
        Export PDF
      </button>
      <button onClick={() => exportFile('csv')} className="app-button-secondary px-4 py-2 text-sm" type="button">
        Export CSV
      </button>
    </div>
  );
}

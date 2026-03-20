'use client';

import { useCallback, useState } from 'react';
import { Upload, FileText, FileSpreadsheet, File } from 'lucide-react';

interface PortfolioUploadProps {
  onFile: (file: File) => void;
}

const ACCEPTED = '.csv,.xlsx,.xls,.pdf,.txt';

function FileIcon({ ext }: { ext: string }) {
  if (ext === 'xlsx' || ext === 'xls') return <FileSpreadsheet size={32} />;
  if (ext === 'csv' || ext === 'txt') return <FileText size={32} />;
  return <File size={32} />;
}

export default function PortfolioUpload({ onFile }: PortfolioUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string>('');
  const [fileExt, setFileExt] = useState<string>('');

  const handleFile = useCallback((file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    setFileName(file.name);
    setFileExt(ext);
    onFile(file);
  }, [onFile]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const onInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  }, [handleFile]);

  return (
    <div
      className="rounded-lg p-8 text-center transition-colors cursor-pointer"
      style={{
        background: isDragging ? 'rgba(0,212,255,0.05)' : 'var(--bg-card)',
        border: `2px dashed ${isDragging ? 'var(--accent-cyan)' : 'var(--border)'}`,
      }}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={onDrop}
      onClick={() => document.getElementById('portfolio-file-input')?.click()}
    >
      <input
        id="portfolio-file-input"
        type="file"
        accept={ACCEPTED}
        className="hidden"
        onChange={onInputChange}
      />

      {fileName ? (
        <>
          <div className="mx-auto mb-2 w-8 h-8 flex items-center justify-center" style={{ color: 'var(--accent-green)' }}>
            <FileIcon ext={fileExt} />
          </div>
          <p className="font-medium" style={{ color: 'var(--text-primary)' }}>{fileName}</p>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Loaded. Drop another file to replace.
          </p>
        </>
      ) : (
        <>
          <Upload size={32} className="mx-auto mb-2" style={{ color: 'var(--text-muted)' }} />
          <p className="font-medium" style={{ color: 'var(--text-primary)' }}>
            Drop your portfolio file here
          </p>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            or click to browse
          </p>
          <div className="flex items-center justify-center gap-2 mt-3 flex-wrap">
            {['CSV', 'XLSX', 'XLS', 'PDF'].map(fmt => (
              <span
                key={fmt}
                className="text-xs px-2 py-0.5 rounded"
                style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
              >
                {fmt}
              </span>
            ))}
          </div>
          <p className="text-xs mt-3" style={{ color: 'var(--text-muted)' }}>
            Supports Groww, Zerodha, CDSL, and other broker formats
          </p>
        </>
      )}
    </div>
  );
}

import { useState } from 'react';
import { X, Upload, CheckCircle2, AlertCircle } from 'lucide-react';
import { PLATFORM_MAP } from '../../services/coding/platformRegistry';
import { parseManualImport } from '../../services/coding/codingApi';

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

export default function ManualImportModal({
  platformId,
  existingRecords = [],
  onConfirmImport,
  onClose,
}) {
  const platform = PLATFORM_MAP[platformId];
  const [preview, setPreview] = useState(null);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const [replaceExisting, setReplaceExisting] = useState(false);

  if (!platform) return null;

  const handleFileChange = async (e) => {
    setError('');
    setPreview(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_BYTES) {
      setError('File exceeds 2 MB limit.');
      return;
    }

    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.csv') && !lower.endsWith('.json')) {
      setError('Only .csv or .json files are accepted.');
      return;
    }

    try {
      const text = await file.text();
      const result = parseManualImport(
        text,
        file.name,
        platformId,
        replaceExisting ? [] : existingRecords
      );
      if (result.error) {
        setError(result.error);
        return;
      }
      setFileName(file.name);
      setPreview(result);
    } catch {
      setError('Unable to read the selected file.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-label={`Manual import for ${platform.name}`}
    >
      <div className="w-full max-w-md rounded-2xl border border-[#cfe3da]/20 bg-[#0d261c] p-5 text-[#eef6f2] shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#cfe3da]/15 pb-3">
          <div>
            <h3 className="text-sm font-semibold">Manual Import — {platform.name}</h3>
            <p className="mt-0.5 text-[11px] text-[#cfe3da]/70">
              Upload a CSV or JSON file with columns/keys: <code className="text-[#7ee8c7]">problemId, problemName, difficulty, solvedAt, problemUrl</code>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#cfe3da]/15 p-1 text-[#cfe3da]/70 hover:text-white"
            aria-label="Close import modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#7ee8c7]/35 bg-[#062B20]/60 px-4 py-5 text-center transition-colors hover:border-[#7ee8c7]/70">
            <Upload className="mb-2 h-5 w-5 text-[#7ee8c7]" />
            <span className="text-xs font-medium">
              {fileName || 'Choose .csv or .json file'}
            </span>
            <span className="mt-1 text-[10px] text-[#cfe3da]/60">Max 2 MB</span>
            <input
              type="file"
              accept=".csv,.json,text/csv,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <label className="flex items-center gap-2 text-xs text-[#cfe3da]/85">
            <input
              type="checkbox"
              checked={replaceExisting}
              onChange={(e) => {
                setReplaceExisting(e.target.checked);
                setPreview(null);
              }}
              className="accent-[#7ee8c7]"
            />
            Replace existing manual records for {platform.name}
          </label>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-400/35 bg-rose-500/10 p-2.5 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {preview && (
            <div className="rounded-xl border border-[#cfe3da]/15 bg-[#062B20]/70 p-3 text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 font-medium text-[#7ee8c7]">
                <CheckCircle2 className="h-4 w-4" />
                <span>Import Preview ({fileName})</span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                <div className="rounded-lg bg-[#0d261c] p-2">
                  <div className="font-mono text-sm font-bold text-emerald-300">{preview.accepted.length}</div>
                  <div className="text-[10px] text-[#cfe3da]/70">Accepted</div>
                </div>
                <div className="rounded-lg bg-[#0d261c] p-2">
                  <div className="font-mono text-sm font-bold text-amber-300">{preview.duplicates.length}</div>
                  <div className="text-[10px] text-[#cfe3da]/70">Duplicates</div>
                </div>
                <div className="rounded-lg bg-[#0d261c] p-2">
                  <div className="font-mono text-sm font-bold text-rose-300">{preview.rejected.length}</div>
                  <div className="text-[10px] text-[#cfe3da]/70">Rejected</div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#cfe3da]/15 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#cfe3da]/20 px-3 py-1.5 text-xs text-[#cfe3da] hover:bg-[#123829]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!preview || preview.accepted.length === 0}
            onClick={() => {
              onConfirmImport(platformId, preview.accepted, replaceExisting);
              onClose();
            }}
            className="rounded-lg bg-[#7ee8c7] px-3.5 py-1.5 text-xs font-semibold text-[#041810] transition-colors hover:bg-[#9ef0d6] disabled:opacity-40"
          >
            Confirm Import
          </button>
        </div>
      </div>
    </div>
  );
}

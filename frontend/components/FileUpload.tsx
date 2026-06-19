interface Props {
  onFilesChange: (files: File[]) => void;
}

export default function FileUpload({ onFilesChange }: Props) {
  return (
    <label className="block">
      <span className="app-label">Upload acceptance criteria file(s)</span>
      <input
        type="file"
        accept=".docx,.txt"
        multiple
        onChange={(event) => onFilesChange(Array.from(event.target.files || []))}
        className="app-input"
      />
      <span className="app-muted mt-2 block text-xs">Supported: DOCX and TXT. You can upload more than one file.</span>
    </label>
  );
}

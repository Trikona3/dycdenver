import { useEffect, useId, useRef, useState } from 'react';
import { IMAGE_TYPES, imageFileError } from '@/lib/image-upload';
import './image-picker.css';

export function ImagePicker({ initialUrl = '', disabled = false }: { initialUrl?: string; disabled?: boolean }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(initialUrl);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    if (!file) { setPreview(''); return; }
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);
  const clearFile = () => { setFile(null); if (input.current) { input.current.value = ''; input.current.setCustomValidity(''); } };
  return <div className="admin-image-picker">
    <label htmlFor={`${id}-file`}>Image</label>
    <p id={`${id}-hint`}>JPEG, PNG, WebP or GIF. Maximum 5 MB. The image uploads when you save.</p>
    <input ref={input} id={`${id}-file`} name="imageFile" type="file" accept={IMAGE_TYPES.join(',')} disabled={disabled} aria-describedby={`${id}-hint${error ? ` ${id}-error` : ''}`} aria-invalid={Boolean(error)} onChange={event => {
      const selected = event.target.files?.[0];
      if (!selected) { clearFile(); setError(''); return; }
      const problem = imageFileError(selected);
      setError(problem);
      if (problem) { clearFile(); event.target.setCustomValidity(problem); return; }
      event.target.setCustomValidity('');
      setFile(selected);
    }} />
    {(preview || url) && <div className="admin-image-preview"><img src={preview || url} alt="Selected image preview" /></div>}
    {(file || url) && <button type="button" className="button button-dark" disabled={disabled} onClick={() => { clearFile(); setUrl(''); setError(''); }}>Remove image</button>}
    <label htmlFor={`${id}-url`}>Or use an existing image URL</label>
    <input id={`${id}-url`} name="imageUrl" type="url" value={url} disabled={disabled || Boolean(file)} onChange={event => { setUrl(event.target.value); setError(''); }} placeholder="https://..." />
    {error && <p className="field-error" id={`${id}-error`} role="alert">{error}</p>}
  </div>;
}

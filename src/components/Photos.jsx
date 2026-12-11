import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, ImagePlus, X } from 'lucide-react';

export const MAX_PHOTOS = 3;

/* Resize + compress a photo in the browser so uploads stay light (≈100–200 KB each).
   In the MERN build, send the File to your API (multer → S3/Cloudinary) instead. */
function compress(file, max = 1280, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: file.name, src: c.toDataURL('image/jpeg', quality) });
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read that image')); };
    img.src = url;
  });
}

/** Photo picker used in the raise-request form. Opens camera or gallery on phones. */
export function PhotoPicker({ value, onChange }) {
  const input = useRef(null);
  const [drag, setDrag] = useState(false);
  const [err, setErr] = useState('');
  const left = MAX_PHOTOS - value.length;

  async function add(files) {
    setErr('');
    const list = Array.from(files || []).filter((f) => f.type.startsWith('image/'));
    if (!list.length) return;
    if (list.length > left) setErr(`You can attach up to ${MAX_PHOTOS} photos.`);
    try {
      const done = await Promise.all(list.slice(0, left).map((f) => compress(f)));
      onChange([...value, ...done]);
    } catch (e) { setErr(e.message); }
    if (input.current) input.current.value = '';
  }

  return (
    <div className="photos">
      <span className="field-label">Photos <span className="muted">(optional, up to {MAX_PHOTOS})</span></span>
      <div className="photo-grid">
        <AnimatePresence>
          {value.map((p) => (
            <motion.div key={p.id} className="thumb" layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}>
              <img src={p.src} alt={p.name || 'Attached photo'} />
              <button type="button" className="thumb-x" aria-label="Remove photo" onClick={() => onChange(value.filter((x) => x.id !== p.id))}><X size={14} /></button>
            </motion.div>
          ))}
        </AnimatePresence>
        {left > 0 && (
          <label className={`drop ${drag ? 'on' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); add(e.dataTransfer.files); }}>
            <input ref={input} type="file" accept="image/*" multiple onChange={(e) => add(e.target.files)} />
            <ImagePlus size={22} />
            <span className="drop-t">Add photo</span>
            <span className="drop-s"><Camera size={12} /> Camera or gallery</span>
          </label>
        )}
      </div>
      {err && <div className="err">{err}</div>}
      <p className="hint">A clear photo helps the contractor arrive with the right parts.</p>
    </div>
  );
}

/** Read-only strip of photos with a full-screen viewer. */
export function PhotoStrip({ photos = [], size = 'md' }) {
  const [open, setOpen] = useState(null);
  if (!photos.length) return null;
  return (
    <>
      <div className={`strip strip-${size}`}>
        {photos.map((p, i) => (
          <button key={p.id || i} type="button" className="strip-item" onClick={() => setOpen(i)} aria-label={`View photo ${i + 1}`}>
            <img src={p.src} alt={p.name || `Photo ${i + 1}`} loading="lazy" />
          </button>
        ))}
      </div>
      <AnimatePresence>
        {open != null && (
          <motion.div className="lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}>
            <motion.img key={open} src={photos[open].src} alt="" initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} onClick={(e) => e.stopPropagation()} />
            <div className="lb-bar" onClick={(e) => e.stopPropagation()}>
              {photos.length > 1 && photos.map((_, i) => <button key={i} className={`lb-dot ${i === open ? 'on' : ''}`} aria-label={`Photo ${i + 1}`} onClick={() => setOpen(i)} />)}
              <button className="lb-close" onClick={() => setOpen(null)}><X size={16} /> Close</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

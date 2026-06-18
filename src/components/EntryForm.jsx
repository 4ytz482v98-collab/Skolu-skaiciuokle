import { useRef, useState } from 'react';
import { currentMonthStr } from '../lib/storage';

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Downscale large photos before storing — localStorage has limited space,
// and a phone camera photo can be several MB. We don't need full
// resolution for an evidence screenshot to be legible.
async function downscaleImage(dataUrl, maxDim = 1400) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const scale = maxDim / Math.max(width, height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export default function EntryForm({ tracker, existingEntry, onSave, onCancel }) {
  const [month, setMonth] = useState(existingEntry?.month || currentMonthStr());
  const [expectedAmount, setExpectedAmount] = useState(
    String(existingEntry?.expectedAmount ?? tracker.expectedAmount ?? '')
  );
  const [receivedAmount, setReceivedAmount] = useState(
    existingEntry ? String(existingEntry.receivedAmount) : ''
  );
  const [note, setNote] = useState(existingEntry?.note || '');
  const [photos, setPhotos] = useState(existingEntry?.photos || []);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  async function handleFiles(fileList) {
    setUploading(true);
    const files = Array.from(fileList);
    const newPhotos = [];
    for (const file of files) {
      if (!file.type.startsWith('image/')) continue;
      const raw = await fileToDataUrl(file);
      const downscaled = await downscaleImage(raw);
      newPhotos.push(downscaled);
    }
    setPhotos((prev) => [...prev, ...newPhotos]);
    setUploading(false);
  }

  function removePhoto(index) {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSave({
      month,
      expectedAmount: parseFloat(String(expectedAmount).replace(',', '.')) || 0,
      receivedAmount: parseFloat(String(receivedAmount).replace(',', '.')) || 0,
      note: note.trim(),
      photos,
    });
  }

  return (
    <div className="screen">
      <div className="screen__header screen__header--with-back">
        <button className="back-btn" onClick={onCancel} aria-label="Atgal">
          <i className="ti ti-arrow-left" aria-hidden="true" />
        </button>
        <h1 className="screen__title">{existingEntry ? 'Redaguoti mėnesį' : 'Naujas mėnesis'}</h1>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        <label className="field">
          <span className="field__label">Mėnuo</span>
          <input
            className="field__input"
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            required
          />
        </label>

        <div className="field-row">
          <label className="field">
            <span className="field__label">Turėjo būti</span>
            <div className="field__input-with-suffix">
              <input
                className="field__input"
                type="text"
                inputMode="decimal"
                value={expectedAmount}
                onChange={(e) => setExpectedAmount(e.target.value)}
              />
              <span className="field__suffix">€</span>
            </div>
          </label>
          <label className="field">
            <span className="field__label">Gauta faktiškai</span>
            <div className="field__input-with-suffix">
              <input
                className="field__input"
                type="text"
                inputMode="decimal"
                placeholder="0"
                value={receivedAmount}
                onChange={(e) => setReceivedAmount(e.target.value)}
                autoFocus={!existingEntry}
              />
              <span className="field__suffix">€</span>
            </div>
          </label>
        </div>

        <label className="field">
          <span className="field__label">Pastaba (neprivaloma)</span>
          <textarea
            className="field__input field__textarea"
            placeholder="pvz. pervedė dalimis, vėlavo 5 dienas"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
          />
        </label>

        <div className="field">
          <span className="field__label">Priedai (pervedimo nuotrauka, ekrano nuotrauka)</span>
          <div className="photo-grid">
            {photos.map((photo, i) => (
              <div key={i} className="photo-thumb">
                <img src={photo} alt={`Priedas ${i + 1}`} />
                <button
                  type="button"
                  className="photo-thumb__remove"
                  onClick={() => removePhoto(i)}
                  aria-label="Pašalinti nuotrauką"
                >
                  <i className="ti ti-x" aria-hidden="true" />
                </button>
              </div>
            ))}
            <button
              type="button"
              className="photo-add-btn"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? (
                <i className="ti ti-loader-2 photo-add-btn__spin" aria-hidden="true" />
              ) : (
                <>
                  <i className="ti ti-camera-plus" aria-hidden="true" />
                  <span>Pridėti</span>
                </>
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              style={{ display: 'none' }}
              onChange={(e) => {
                if (e.target.files?.length) handleFiles(e.target.files);
                e.target.value = '';
              }}
            />
          </div>
        </div>

        <button type="submit" className="btn btn--primary">Išsaugoti</button>
      </form>
    </div>
  );
}

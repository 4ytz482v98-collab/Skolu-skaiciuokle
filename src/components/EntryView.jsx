import { useState } from 'react';
import { monthLabel } from '../lib/storage';

function fmt(n) {
  return n.toLocaleString('lt-LT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function EntryView({ entry, onBack, onEdit, onDelete }) {
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const diff = entry.expectedAmount - entry.receivedAmount;
  const photos = entry.photos || [];

  return (
    <div className="screen">
      <div className="screen__header screen__header--with-back">
        <button className="back-btn" onClick={onBack} aria-label="Atgal">
          <i className="ti ti-arrow-left" aria-hidden="true" />
        </button>
        <h1 className="screen__title">{monthLabel(entry.month)}</h1>
        <button className="icon-btn" onClick={onEdit} aria-label="Redaguoti">
          <i className="ti ti-pencil" aria-hidden="true" />
        </button>
      </div>

      <div className="entry-view-summary">
        <div className="entry-view-summary__row">
          <span className="entry-view-summary__label">Turėjo būti</span>
          <span className="entry-view-summary__value mono-num">{fmt(entry.expectedAmount)} €</span>
        </div>
        <div className="entry-view-summary__row">
          <span className="entry-view-summary__label">Gauta faktiškai</span>
          <span className="entry-view-summary__value mono-num">{fmt(entry.receivedAmount)} €</span>
        </div>
        {diff > 0.5 ? (
          <div className="entry-view-summary__status entry-view-summary__status--bad">
            <i className="ti ti-alert-triangle" aria-hidden="true" />
            <span>Trūksta <strong className="mono-num">{fmt(diff)} €</strong></span>
          </div>
        ) : (
          <div className="entry-view-summary__status entry-view-summary__status--ok">
            <i className="ti ti-check" aria-hidden="true" />
            <span>Sumokėta pilnai</span>
          </div>
        )}
      </div>

      {entry.note && (
        <div className="entry-view-note">
          <span className="entry-view-note__label">Pastaba</span>
          <p className="entry-view-note__text">{entry.note}</p>
        </div>
      )}

      {photos.length > 0 && (
        <div className="entry-view-photos">
          <span className="entry-view-note__label">Priedai</span>
          <div className="photo-grid">
            {photos.map((photo, i) => (
              <button
                key={i}
                type="button"
                className="photo-thumb photo-thumb--view"
                onClick={() => setLightboxIndex(i)}
                aria-label={`Atidaryti priedą ${i + 1}`}
              >
                <img src={photo} alt={`Priedas ${i + 1}`} />
              </button>
            ))}
          </div>
        </div>
      )}

      <button className="btn btn--outline btn--full" onClick={onEdit}>
        <i className="ti ti-pencil" aria-hidden="true" /> Redaguoti
      </button>
      <button className="btn btn--danger-ghost btn--full" onClick={onDelete}>
        <i className="ti ti-trash" aria-hidden="true" /> Ištrinti įrašą
      </button>

      {lightboxIndex !== null && (
        <div className="lightbox" onClick={() => setLightboxIndex(null)}>
          <button
            className="lightbox__close"
            onClick={() => setLightboxIndex(null)}
            aria-label="Uždaryti"
          >
            <i className="ti ti-x" aria-hidden="true" />
          </button>
          {photos.length > 1 && (
            <>
              <button
                className="lightbox__nav lightbox__nav--prev"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((i) => (i - 1 + photos.length) % photos.length);
                }}
                aria-label="Ankstesnė nuotrauka"
              >
                <i className="ti ti-chevron-left" aria-hidden="true" />
              </button>
              <button
                className="lightbox__nav lightbox__nav--next"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((i) => (i + 1) % photos.length);
                }}
                aria-label="Kita nuotrauka"
              >
                <i className="ti ti-chevron-right" aria-hidden="true" />
              </button>
            </>
          )}
          <img
            className="lightbox__image"
            src={photos[lightboxIndex]}
            alt={`Priedas ${lightboxIndex + 1}`}
            onClick={(e) => e.stopPropagation()}
          />
          {photos.length > 1 && (
            <span className="lightbox__counter">{lightboxIndex + 1} / {photos.length}</span>
          )}
        </div>
      )}
    </div>
  );
}

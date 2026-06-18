import { useState } from 'react';
import { monthLabel, deleteTracker, deleteEntry } from '../lib/storage';
import YearlyChart from './YearlyChart';

function fmt(n) {
  return Math.round(n).toLocaleString('lt-LT');
}

export default function TrackerDetail({ tracker, onBack, onAddEntry, onViewEntry, onChange, onExportReport }) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  function handleDeleteTracker() {
    deleteTracker(tracker.id);
    onChange();
    onBack();
  }

  function handleDeleteEntry(entryId) {
    deleteEntry(tracker.id, entryId);
    onChange();
  }

  return (
    <div className="screen">
      <div className="screen__header screen__header--with-back">
        <button className="back-btn" onClick={onBack} aria-label="Atgal">
          <i className="ti ti-arrow-left" aria-hidden="true" />
        </button>
        <h1 className="screen__title">{tracker.name}</h1>
        <button className="icon-btn" onClick={() => setConfirmDelete(true)} aria-label="Ištrinti sekiklį">
          <i className="ti ti-trash" aria-hidden="true" />
        </button>
      </div>

      {tracker.payerName && (
        <p className="tracker-meta">
          Moka: {tracker.payerName}
          {tracker.dueDay && ` · iki ${tracker.dueDay} d.`}
        </p>
      )}

      {tracker.entries.length > 0 && <YearlyChart entries={tracker.entries} />}

      <div className="entries-section">
        <div className="entries-section__head">
          <span className="entries-section__title">Mėnesiai</span>
          <button className="btn btn--small" onClick={onAddEntry}>
            <i className="ti ti-plus" aria-hidden="true" /> Pridėti mėnesį
          </button>
        </div>

        {tracker.entries.length === 0 ? (
          <p className="empty-hint">Kol kas nėra įrašų. Pridėkite pirmą mėnesį.</p>
        ) : (
          <div className="entry-list">
            {[...tracker.entries].reverse().map((entry) => {
              const diff = entry.expectedAmount - entry.receivedAmount;
              return (
                <div key={entry.id} className="entry-row" onClick={() => onViewEntry(entry)}>
                  <div className="entry-row__main">
                    <span className="entry-row__month">{monthLabel(entry.month)}</span>
                    <span className="entry-row__amounts mono-num">
                      {fmt(entry.receivedAmount)} € <span className="entry-row__of">/ {fmt(entry.expectedAmount)} €</span>
                    </span>
                  </div>
                  <div className="entry-row__side">
                    {entry.photos && entry.photos.length > 0 && (
                      <i className="ti ti-paperclip entry-row__icon" aria-hidden="true" title="Yra priedų" />
                    )}
                    {diff > 0.5 ? (
                      <span className="badge badge--deficit mono-num">−{fmt(diff)} €</span>
                    ) : (
                      <span className="badge badge--ok">
                        <i className="ti ti-check" aria-hidden="true" />
                      </span>
                    )}
                    <button
                      className="icon-btn icon-btn--ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteEntry(entry.id);
                      }}
                      aria-label="Ištrinti įrašą"
                    >
                      <i className="ti ti-x" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {tracker.entries.length > 0 && (
        <button className="btn btn--outline btn--full" onClick={onExportReport}>
          <i className="ti ti-file-text" aria-hidden="true" /> Sukurti ataskaitą
        </button>
      )}

      {confirmDelete && (
        <div className="modal-overlay" onClick={() => setConfirmDelete(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <p className="modal__text">
              Ištrinti sekiklį „{tracker.name}“ ir visus jo {tracker.entries.length} įrašus?
              Šio veiksmo negalima atšaukti.
            </p>
            <div className="modal__actions">
              <button className="btn btn--outline" onClick={() => setConfirmDelete(false)}>Atšaukti</button>
              <button className="btn btn--danger" onClick={handleDeleteTracker}>Ištrinti</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

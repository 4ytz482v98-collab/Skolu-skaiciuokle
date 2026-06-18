import { trackerTotals } from '../lib/storage';
import CombinedYearlyChart from './CombinedYearlyChart';

function fmt(n) {
  return Math.round(n).toLocaleString('lt-LT');
}

export default function TrackerList({ trackers, onOpen, onCreate }) {
  const grandShortfall = trackers.reduce((sum, t) => sum + trackerTotals(t).shortfall, 0);

  return (
    <div className="screen">
      <div className="screen__header">
        <div>
          <h1 className="screen__title">Mokėjimų sekimas</h1>
          <p className="screen__subtitle">Visi duomenys saugomi tik šiame įrenginyje</p>
        </div>
      </div>

      {trackers.length > 0 && (
        <div className={grandShortfall > 0 ? 'summary-band summary-band--deficit' : 'summary-band'}>
          <span className="summary-band__label">Bendras trūkstamas likutis</span>
          <span className="summary-band__value mono-num">
            {grandShortfall > 0 ? '−' : ''}{fmt(Math.abs(grandShortfall))} €
          </span>
        </div>
      )}

      {trackers.length > 0 && <CombinedYearlyChart trackers={trackers} />}

      <div className="tracker-grid">
        {trackers.map((tracker) => {
          const { totalExpected, totalReceived, shortfall } = trackerTotals(tracker);
          const pct = totalExpected > 0 ? Math.min(100, Math.round((totalReceived / totalExpected) * 100)) : 100;
          const status = shortfall > 0.5 ? 'deficit' : 'ok';

          return (
            <button key={tracker.id} className="tracker-card" onClick={() => onOpen(tracker.id)}>
              <div className="tracker-card__head">
                <span className="tracker-card__name">{tracker.name}</span>
                <i className="ti ti-chevron-right tracker-card__chevron" aria-hidden="true" />
              </div>
              <div className="tracker-card__amounts">
                <span className="tracker-card__received mono-num">{fmt(totalReceived)} €</span>
                <span className="tracker-card__expected mono-num"> / {fmt(totalExpected)} €</span>
              </div>
              <div className="progress-track">
                <div
                  className={status === 'deficit' ? 'progress-fill progress-fill--deficit' : 'progress-fill'}
                  style={{ width: `${pct}%` }}
                />
              </div>
              {shortfall > 0.5 && (
                <span className="tracker-card__shortfall mono-num">trūksta {fmt(shortfall)} €</span>
              )}
            </button>
          );
        })}

        <button className="tracker-card tracker-card--new" onClick={onCreate}>
          <i className="ti ti-plus" aria-hidden="true" style={{ fontSize: 22 }} />
          <span>Naujas sekiklis</span>
        </button>
      </div>

      {trackers.length === 0 && (
        <p className="empty-hint">
          Pridėkite pirmą sekiklį — pvz. „Kita“ arba „Vaiko išlaikymas“ — ir kiekvieną mėnesį
          žymėkite, kiek turėjo būti gauta ir kiek faktiškai gavote.
        </p>
      )}
    </div>
  );
}

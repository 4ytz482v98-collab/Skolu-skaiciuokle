import { debtProgress } from '../lib/storage';

function fmt(n) {
  return Math.round(n).toLocaleString('lt-LT');
}

export default function MyDebtsList({ debts, onOpen, onCreate }) {
  return (
    <div className="screen">
      <div className="screen__header">
        <div>
          <h1 className="screen__title">Mano skolos</h1>
          <p className="screen__subtitle">Pinigai, kuriuos jūs turite sumokėti kitiems</p>
        </div>
      </div>

      <div className="tracker-grid">
        {debts.map((debt) => {
          const { paid, remaining, pct } = debtProgress(debt);
          return (
            <button key={debt.id} className="tracker-card" onClick={() => onOpen(debt.id)}>
              <div className="tracker-card__head">
                <span className="tracker-card__name">{debt.name}</span>
                <i className="ti ti-chevron-right tracker-card__chevron" aria-hidden="true" />
              </div>
              <div className="tracker-card__amounts">
                <span className="tracker-card__received mono-num">{fmt(paid)} €</span>
                <span className="tracker-card__expected mono-num"> / {fmt(debt.totalAmount)} €</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill progress-fill--debt" style={{ width: `${pct}%` }} />
              </div>
              {remaining > 0.5 ? (
                <span className="tracker-card__remaining mono-num">likutis {fmt(remaining)} €</span>
              ) : (
                <span className="tracker-card__shortfall-ok">Skola padengta</span>
              )}
            </button>
          );
        })}

        <button className="tracker-card tracker-card--new" onClick={onCreate}>
          <i className="ti ti-plus" aria-hidden="true" style={{ fontSize: 22 }} />
          <span>Nauja skola</span>
        </button>
      </div>

      {debts.length === 0 && (
        <p className="empty-hint">
          Pridėkite skolą — pvz. „Skola tėvui už automobilį“ — nurodykite bendrą sumą, ir
          pažymėkite kiekvieną kartą, kai sumokate dalį, nesvarbu kokio dydžio.
        </p>
      )}
    </div>
  );
}

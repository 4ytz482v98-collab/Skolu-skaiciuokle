import { useState } from 'react';
import {
  debtProgress,
  debtPaceEstimate,
  formatDateLT,
  deleteMyDebt,
  deleteDebtPayment,
} from '../lib/storage';

function fmt(n) {
  return n.toLocaleString('lt-LT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function MyDebtDetail({ debt, onBack, onAddPayment, onChange }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { paid, remaining, pct } = debtProgress(debt);
  const paceEstimate = debtPaceEstimate(debt);
  const isPaidOff = remaining <= 0.5;

  function handleDeleteDebt() {
    deleteMyDebt(debt.id);
    onChange();
    onBack();
  }

  function handleDeletePayment(paymentId) {
    deleteDebtPayment(debt.id, paymentId);
    onChange();
  }

  return (
    <div className="screen">
      <div className="screen__header screen__header--with-back">
        <button className="back-btn" onClick={onBack} aria-label="Atgal">
          <i className="ti ti-arrow-left" aria-hidden="true" />
        </button>
        <h1 className="screen__title">{debt.name}</h1>
        <button className="icon-btn" onClick={() => setConfirmDelete(true)} aria-label="Ištrinti skolą">
          <i className="ti ti-trash" aria-hidden="true" />
        </button>
      </div>

      {debt.creditorName && <p className="tracker-meta">Kam skolinga: {debt.creditorName}</p>}

      <div className="debt-summary">
        <div className="debt-summary__main">
          <span className="debt-summary__remaining-label">
            {isPaidOff ? 'Skola padengta' : 'Likutis'}
          </span>
          <span className={isPaidOff ? 'debt-summary__remaining-value debt-summary__remaining-value--done mono-num' : 'debt-summary__remaining-value mono-num'}>
            {fmt(remaining)} €
          </span>
        </div>

        <div className="progress-track progress-track--lg">
          <div className="progress-fill progress-fill--debt" style={{ width: `${pct}%` }} />
        </div>

        <div className="debt-summary__row">
          <span className="debt-summary__label">Sumokėta</span>
          <span className="debt-summary__value mono-num">{fmt(paid)} € <span className="debt-summary__pct">({pct}%)</span></span>
        </div>
        <div className="debt-summary__row">
          <span className="debt-summary__label">Bendra suma</span>
          <span className="debt-summary__value debt-summary__value--dim mono-num">{fmt(debt.totalAmount)} €</span>
        </div>

        {(debt.targetDate || paceEstimate) && !isPaidOff && (
          <div className="debt-dates">
            {debt.targetDate && (
              <div className="debt-dates__item">
                <i className="ti ti-flag" aria-hidden="true" />
                <span>Tikslinė data: <strong>{formatDateLT(debt.targetDate)}</strong></span>
              </div>
            )}
            {paceEstimate && (
              <div className="debt-dates__item debt-dates__item--estimate">
                <i className="ti ti-trending-up" aria-hidden="true" />
                <span>Pagal dabartinį tempą: <strong>{formatDateLT(paceEstimate)}</strong></span>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="entries-section">
        <div className="entries-section__head">
          <span className="entries-section__title">Mokėjimai</span>
          <button className="btn btn--small" onClick={onAddPayment}>
            <i className="ti ti-plus" aria-hidden="true" /> Pridėti mokėjimą
          </button>
        </div>

        {debt.payments.length === 0 ? (
          <p className="empty-hint">Kol kas nėra mokėjimų. Pažymėkite pirmą sumokėtą sumą.</p>
        ) : (
          <div className="entry-list">
            {[...debt.payments].reverse().map((payment) => (
              <div key={payment.id} className="entry-row entry-row--static">
                <div className="entry-row__main">
                  <span className="entry-row__month">{formatDateLT(payment.date)}</span>
                  <span className="entry-row__amounts mono-num">{fmt(payment.amount)} €</span>
                  {payment.note && <span className="payment-row__note">{payment.note}</span>}
                </div>
                <div className="entry-row__side">
                  <button
                    className="icon-btn icon-btn--ghost"
                    onClick={() => handleDeletePayment(payment.id)}
                    aria-label="Ištrinti mokėjimą"
                  >
                    <i className="ti ti-x" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {confirmDelete && (
        <div className="modal-overlay" onClick={() => setConfirmDelete(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <p className="modal__text">
              Ištrinti skolą „{debt.name}“ ir visus jos {debt.payments.length} mokėjimus?
              Šio veiksmo negalima atšaukti.
            </p>
            <div className="modal__actions">
              <button className="btn btn--outline" onClick={() => setConfirmDelete(false)}>Atšaukti</button>
              <button className="btn btn--danger" onClick={handleDeleteDebt}>Ištrinti</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

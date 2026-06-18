import { useState } from 'react';

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export default function DebtPaymentForm({ onSave, onCancel }) {
  const [date, setDate] = useState(todayStr());
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!amount) return;
    onSave({
      date,
      amount: parseFloat(amount.replace(',', '.')) || 0,
      note: note.trim(),
    });
  }

  return (
    <div className="screen">
      <div className="screen__header screen__header--with-back">
        <button className="back-btn" onClick={onCancel} aria-label="Atgal">
          <i className="ti ti-arrow-left" aria-hidden="true" />
        </button>
        <h1 className="screen__title">Naujas mokėjimas</h1>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        <label className="field">
          <span className="field__label">Data</span>
          <input
            className="field__input"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </label>

        <label className="field">
          <span className="field__label">Sumokėta suma</span>
          <div className="field__input-with-suffix">
            <input
              className="field__input"
              type="text"
              inputMode="decimal"
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              autoFocus
              required
            />
            <span className="field__suffix">€</span>
          </div>
        </label>

        <label className="field">
          <span className="field__label">Pastaba (neprivaloma)</span>
          <textarea
            className="field__input field__textarea"
            placeholder="pvz. pervedžiau grynais"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
          />
        </label>

        <button type="submit" className="btn btn--primary">Išsaugoti</button>
      </form>
    </div>
  );
}

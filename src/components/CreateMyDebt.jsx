import { useState } from 'react';

export default function CreateMyDebt({ onSave, onCancel }) {
  const [name, setName] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [creditorName, setCreditorName] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [note, setNote] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !totalAmount) return;
    onSave({
      name: name.trim(),
      totalAmount: parseFloat(totalAmount.replace(',', '.')) || 0,
      creditorName: creditorName.trim(),
      targetDate: targetDate || null,
      note: note.trim(),
    });
  }

  return (
    <div className="screen">
      <div className="screen__header screen__header--with-back">
        <button className="back-btn" onClick={onCancel} aria-label="Atgal">
          <i className="ti ti-arrow-left" aria-hidden="true" />
        </button>
        <h1 className="screen__title">Nauja skola</h1>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        <label className="field">
          <span className="field__label">Pavadinimas</span>
          <input
            className="field__input"
            type="text"
            placeholder="pvz. Skola tėvui už automobilį"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            required
          />
        </label>

        <label className="field">
          <span className="field__label">Bendra suma</span>
          <div className="field__input-with-suffix">
            <input
              className="field__input"
              type="text"
              inputMode="decimal"
              placeholder="0"
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
              required
            />
            <span className="field__suffix">€</span>
          </div>
        </label>

        <label className="field">
          <span className="field__label">Kam skolinga (neprivaloma)</span>
          <input
            className="field__input"
            type="text"
            placeholder="pvz. Tėtis"
            value={creditorName}
            onChange={(e) => setCreditorName(e.target.value)}
          />
        </label>

        <label className="field">
          <span className="field__label">Tikslinė data (neprivaloma)</span>
          <input
            className="field__input"
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
          />
        </label>

        <label className="field">
          <span className="field__label">Pastaba (neprivaloma)</span>
          <textarea
            className="field__input field__textarea"
            placeholder="pvz. susitarta grąžinti per metus"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
          />
        </label>

        <button type="submit" className="btn btn--primary">Sukurti skolą</button>
      </form>
    </div>
  );
}

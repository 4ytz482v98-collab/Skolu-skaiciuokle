import { useState } from 'react';

export default function CreateTracker({ onSave, onCancel }) {
  const [name, setName] = useState('');
  const [expectedAmount, setExpectedAmount] = useState('');
  const [dueDay, setDueDay] = useState('');
  const [payerName, setPayerName] = useState('');
  const [note, setNote] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      expectedAmount: parseFloat(expectedAmount.replace(',', '.')) || 0,
      dueDay: dueDay || null,
      payerName: payerName.trim(),
      note: note.trim(),
    });
  }

  return (
    <div className="screen">
      <div className="screen__header screen__header--with-back">
        <button className="back-btn" onClick={onCancel} aria-label="Atgal">
          <i className="ti ti-arrow-left" aria-hidden="true" />
        </button>
        <h1 className="screen__title">Naujas sekiklis</h1>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        <label className="field">
          <span className="field__label">Pavadinimas</span>
          <input
            className="field__input"
            type="text"
            placeholder="pvz. Vaiko išlaikymas, Kita, Kreditas"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            required
          />
        </label>

        <label className="field">
          <span className="field__label">Sutarta suma per mėnesį</span>
          <div className="field__input-with-suffix">
            <input
              className="field__input"
              type="text"
              inputMode="decimal"
              placeholder="0"
              value={expectedAmount}
              onChange={(e) => setExpectedAmount(e.target.value)}
            />
            <span className="field__suffix">€</span>
          </div>
        </label>

        <label className="field">
          <span className="field__label">Mokėjimo diena (neprivaloma)</span>
          <input
            className="field__input"
            type="number"
            min="1"
            max="31"
            placeholder="pvz. 15"
            value={dueDay}
            onChange={(e) => setDueDay(e.target.value)}
          />
        </label>

        <label className="field">
          <span className="field__label">Kas turi mokėti (neprivaloma)</span>
          <input
            className="field__input"
            type="text"
            placeholder="pvz. vardas, pavardė"
            value={payerName}
            onChange={(e) => setPayerName(e.target.value)}
          />
        </label>

        <label className="field">
          <span className="field__label">Pastaba (neprivaloma)</span>
          <textarea
            className="field__input field__textarea"
            placeholder="pvz. teismo nutartis Nr., susitarimo data"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
          />
        </label>

        <button type="submit" className="btn btn--primary">Sukurti sekiklį</button>
      </form>
    </div>
  );
}

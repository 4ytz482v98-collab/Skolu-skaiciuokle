import { useRef } from 'react';
import { exportAllAsJSON, importFromJSON } from '../lib/storage';

export default function BackupControls({ onImported }) {
  const fileInputRef = useRef(null);

  function handleExport() {
    const json = exportAllAsJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const date = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `isipareigojimai-atsargine-kopija-${date}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function handleImportFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        importFromJSON(reader.result);
        onImported();
      } catch {
        alert('Nepavyko įkelti failo. Patikrinkite, ar tai teisinga atsarginė kopija.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <div className="backup-controls">
      <button className="backup-controls__btn" onClick={handleExport}>
        <i className="ti ti-download" aria-hidden="true" /> Atsarginė kopija
      </button>
      <button className="backup-controls__btn" onClick={() => fileInputRef.current?.click()}>
        <i className="ti ti-upload" aria-hidden="true" /> Atkurti iš failo
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json"
        style={{ display: 'none' }}
        onChange={handleImportFile}
      />
    </div>
  );
}

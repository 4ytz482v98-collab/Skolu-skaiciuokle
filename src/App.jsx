import { useEffect, useState } from 'react';
import './App.css';
import TrackerList from './components/TrackerList';
import CreateTracker from './components/CreateTracker';
import TrackerDetail from './components/TrackerDetail';
import EntryForm from './components/EntryForm';
import EntryView from './components/EntryView';
import BackupControls from './components/BackupControls';
import MyDebtsList from './components/MyDebtsList';
import CreateMyDebt from './components/CreateMyDebt';
import MyDebtDetail from './components/MyDebtDetail';
import DebtPaymentForm from './components/DebtPaymentForm';
import {
  getTrackers, createTracker, getTracker, addEntry, updateEntry, deleteEntry,
  getMyDebts, createMyDebt, getMyDebt, addDebtPayment,
} from './lib/storage';
import { generateTrackerReport } from './lib/report';

// Simple view-stack navigation — no router needed for this app's depth.
// Tracker stack:  'list' -> 'create' -> 'detail' -> 'entryView' -> 'entry'
// My-debts stack: 'debtsList' -> 'debtsCreate' -> 'debtDetail' -> 'debtPayment'
export default function App() {
  const [section, setSection] = useState('trackers'); // 'trackers' | 'debts'

  const [trackers, setTrackers] = useState([]);
  const [view, setView] = useState('list');
  const [activeTrackerId, setActiveTrackerId] = useState(null);
  const [editingEntry, setEditingEntry] = useState(null);
  const [viewingEntryId, setViewingEntryId] = useState(null);
  const [generatingReport, setGeneratingReport] = useState(false);

  const [myDebts, setMyDebts] = useState([]);
  const [debtView, setDebtView] = useState('debtsList');
  const [activeDebtId, setActiveDebtId] = useState(null);

  useEffect(() => {
    refresh();
    refreshDebts();
  }, []);

  function refresh() {
    setTrackers(getTrackers());
  }

  function refreshDebts() {
    setMyDebts(getMyDebts());
  }

  const activeTracker = activeTrackerId ? getTracker(activeTrackerId) : null;
  const viewingEntry = activeTracker && viewingEntryId
    ? activeTracker.entries.find((e) => e.id === viewingEntryId)
    : null;
  const activeDebt = activeDebtId ? getMyDebt(activeDebtId) : null;

  function handleCreateTracker(data) {
    createTracker(data);
    refresh();
    setView('list');
  }

  function handleOpenTracker(id) {
    setActiveTrackerId(id);
    setView('detail');
  }

  function handleSaveEntry(entryData) {
    if (editingEntry) {
      updateEntry(activeTrackerId, editingEntry.id, entryData);
    } else {
      addEntry(activeTrackerId, entryData);
    }
    refresh();
    setEditingEntry(null);
    setView('detail');
  }

  function handleDeleteViewingEntry() {
    if (!viewingEntryId) return;
    deleteEntry(activeTrackerId, viewingEntryId);
    refresh();
    setViewingEntryId(null);
    setView('detail');
  }

  async function handleExportReport() {
    if (!activeTracker) return;
    setGeneratingReport(true);
    try {
      const doc = await generateTrackerReport(activeTracker);
      doc.save(`ataskaita-${activeTracker.name.toLowerCase().replace(/\s+/g, '-')}.pdf`);
    } finally {
      setGeneratingReport(false);
    }
  }

  function handleCreateMyDebt(data) {
    createMyDebt(data);
    refreshDebts();
    setDebtView('debtsList');
  }

  function handleOpenDebt(id) {
    setActiveDebtId(id);
    setDebtView('debtDetail');
  }

  function handleSaveDebtPayment(paymentData) {
    addDebtPayment(activeDebtId, paymentData);
    refreshDebts();
    setDebtView('debtDetail');
  }

  return (
    <div className="app">
      <div className="section-tabs">
        <button
          className={section === 'trackers' ? 'section-tabs__btn section-tabs__btn--active' : 'section-tabs__btn'}
          onClick={() => setSection('trackers')}
        >
          Mokėjimų sekimas
        </button>
        <button
          className={section === 'debts' ? 'section-tabs__btn section-tabs__btn--active' : 'section-tabs__btn'}
          onClick={() => setSection('debts')}
        >
          Mano skolos
        </button>
      </div>

      {section === 'trackers' && (
        <>
          {view === 'list' && (
            <>
              <TrackerList
                trackers={trackers}
                onOpen={handleOpenTracker}
                onCreate={() => setView('create')}
              />
              <BackupControls onImported={refresh} />
            </>
          )}

          {view === 'create' && (
            <CreateTracker onSave={handleCreateTracker} onCancel={() => setView('list')} />
          )}

          {view === 'detail' && activeTracker && (
            <TrackerDetail
              tracker={activeTracker}
              onBack={() => { setActiveTrackerId(null); setView('list'); refresh(); }}
              onAddEntry={() => { setEditingEntry(null); setView('entry'); }}
              onViewEntry={(entry) => { setViewingEntryId(entry.id); setView('entryView'); }}
              onChange={refresh}
              onExportReport={handleExportReport}
            />
          )}

          {view === 'entryView' && viewingEntry && (
            <EntryView
              entry={viewingEntry}
              onBack={() => { setViewingEntryId(null); setView('detail'); }}
              onEdit={() => { setEditingEntry(viewingEntry); setView('entry'); }}
              onDelete={handleDeleteViewingEntry}
            />
          )}

          {view === 'entry' && activeTracker && (
            <EntryForm
              tracker={activeTracker}
              existingEntry={editingEntry}
              onSave={handleSaveEntry}
              onCancel={() => setView(editingEntry ? 'entryView' : 'detail')}
            />
          )}
        </>
      )}

      {section === 'debts' && (
        <>
          {debtView === 'debtsList' && (
            <MyDebtsList
              debts={myDebts}
              onOpen={handleOpenDebt}
              onCreate={() => setDebtView('debtsCreate')}
            />
          )}

          {debtView === 'debtsCreate' && (
            <CreateMyDebt onSave={handleCreateMyDebt} onCancel={() => setDebtView('debtsList')} />
          )}

          {debtView === 'debtDetail' && activeDebt && (
            <MyDebtDetail
              debt={activeDebt}
              onBack={() => { setActiveDebtId(null); setDebtView('debtsList'); refreshDebts(); }}
              onAddPayment={() => setDebtView('debtPayment')}
              onChange={refreshDebts}
            />
          )}

          {debtView === 'debtPayment' && activeDebt && (
            <DebtPaymentForm
              onSave={handleSaveDebtPayment}
              onCancel={() => setDebtView('debtDetail')}
            />
          )}
        </>
      )}

      <AppFooter />

      {generatingReport && (
        <div className="modal-overlay">
          <div className="modal">
            <p className="modal__text">Generuojama ataskaita...</p>
          </div>
        </div>
      )}
    </div>
  );
}

function AppFooter() {
  return (
    <footer className="app-footer">
      <span>Sukūrė Martynas Donskis</span>
      <a href="https://github.com/repos?q=owner%3A%40me" target="_blank" rel="noopener noreferrer">
        GitHub
      </a>
    </footer>
  );
}

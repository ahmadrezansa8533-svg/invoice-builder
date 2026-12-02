import { useState } from 'react';
import {
  Check,
  Eye,
  FileSpreadsheet,
  History,
  PenLine,
  Printer,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import InvoiceForm from './components/InvoiceForm';
import InvoicePreview from './components/InvoicePreview';
import { formatMoney, useInvoice } from './hooks/useInvoice';

export default function App() {
  const [activeTab, setActiveTab] = useState('edit');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const {
    invoice,
    updateField,
    addItem,
    updateItem,
    removeItem,
    resetInvoice,
    fillSampleInvoice,
    savedInvoices,
    saveCurrentInvoice,
    loadInvoice,
    deleteInvoice,
    subtotal,
    taxAmount,
    total,
  } = useInvoice();

  const handleSave = () => {
    saveCurrentInvoice();
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1500);
  };

  const handleLoadFromHistory = (id) => {
    loadInvoice(id);
    setHistoryOpen(false);
  };

  return (
    <div className="app-shell min-h-screen bg-slate-100 text-slate-900">
      <header className="no-print sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white">
              <FileSpreadsheet className="h-4 w-4" />
            </div>
            <h1 className="text-base font-semibold tracking-tight text-slate-900">
              Invoice Builder
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={fillSampleInvoice}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 sm:px-3"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-500" />
              <span>Auto-Fill Sample</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 sm:px-3"
            >
              {justSaved ? (
                <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              ) : (
                <Save className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>{justSaved ? 'Saved' : 'Save Invoice'}</span>
            </button>
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 sm:px-3"
            >
              <History className="h-3.5 w-3.5 shrink-0" />
              <span>History</span>
              {savedInvoices.length > 0 && (
                <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                  {savedInvoices.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={resetInvoice}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 sm:px-3"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-slate-800 sm:px-3"
            >
              <Printer className="h-3.5 w-3.5 shrink-0" />
              <span>Print / PDF</span>
            </button>
          </div>
        </div>

        {/* Mobile Tab Switcher */}
        <div className="no-print border-t border-slate-100 px-4 py-2 lg:hidden">
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
            {[
              { id: 'edit', label: 'Edit', icon: PenLine },
              { id: 'preview', label: 'Preview', icon: Eye },
            ].map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="print-container mx-auto max-w-[1440px] p-4 sm:p-6">
        <div className="print-grid grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
          <div className={`no-print min-w-0 ${activeTab === 'edit' ? 'block' : 'hidden'} lg:block`}>
            <InvoiceForm
              invoice={invoice}
              updateField={updateField}
              addItem={addItem}
              updateItem={updateItem}
              removeItem={removeItem}
            />
          </div>

          <div
            className={`print-preview-pane min-w-0 ${
              activeTab === 'preview' ? 'block' : 'hidden'
            } lg:sticky lg:top-20 lg:block`}
          >
            <InvoicePreview
              invoice={invoice}
              subtotal={subtotal}
              taxAmount={taxAmount}
              total={total}
            />
          </div>
        </div>
      </main>

      {/* Saved Invoices History Drawer */}
      {historyOpen && (
        <div className="no-print fixed inset-0 z-30 flex justify-end">
          <button
            type="button"
            aria-label="Close history"
            onClick={() => setHistoryOpen(false)}
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-[1px]"
          />
          <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-slate-500" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Saved Invoices ({savedInvoices.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                aria-label="Close history drawer"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {savedInvoices.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-xs text-slate-500">
                  No saved invoices yet. Click &ldquo;Save Invoice&rdquo; to store a snapshot.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {savedInvoices.map((entry) => (
                    <li
                      key={entry.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-slate-300"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {entry.invoice?.invoiceNumber || 'Untitled'}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {entry.invoice?.client?.name || 'No client'}
                        </p>
                        <p className="mt-1 text-xs font-medium text-slate-800 tabular-nums">
                          {formatMoney(entry.total, entry.invoice?.currency)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleLoadFromHistory(entry.id)}
                          className="rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-slate-800"
                        >
                          Load
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteInvoice(entry.id)}
                          aria-label="Delete saved invoice"
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

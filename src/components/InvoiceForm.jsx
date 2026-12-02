import { Building2, FileText, Plus, Trash2, User } from 'lucide-react';

const CURRENCIES = [
  { code: 'USD', label: 'USD ($)', symbol: '$' },
  { code: 'EUR', label: 'EUR (€)', symbol: '€' },
  { code: 'TRY', label: 'TRY (₺)', symbol: '₺' },
];

const PARTY_SECTIONS = [
  { key: 'sender', title: 'From (Sender)', icon: Building2, namePlaceholder: 'Your company or name' },
  { key: 'client', title: 'Bill To (Client)', icon: User, namePlaceholder: 'Client company or name' },
];

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 sm:py-2';

const labelClass = 'mb-1 block text-xs font-medium text-slate-600';

export default function InvoiceForm({
  invoice,
  updateField,
  addItem,
  updateItem,
  removeItem,
}) {
  const currencySymbol =
    CURRENCIES.find((c) => c.code === invoice.currency)?.symbol ?? '$';

  const updateParty = (partyKey, field, value) => {
    updateField(partyKey, { ...invoice[partyKey], [field]: value });
  };

  const handleNumberChange = (value) => (value === '' ? '' : Math.max(0, Number(value)));

  return (
    <div className="space-y-5">
      {/* Metadata & Currency */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900">
          <FileText className="h-4 w-4 text-slate-500" />
          <span>Invoice Details</span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className={labelClass}>Invoice #</label>
            <input
              type="text"
              value={invoice.invoiceNumber}
              onChange={(e) => updateField('invoiceNumber', e.target.value)}
              placeholder="INV-001"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Currency</label>
            <select
              value={invoice.currency}
              onChange={(e) => updateField('currency', e.target.value)}
              className={inputClass}
            >
              {CURRENCIES.map(({ code, label }) => (
                <option key={code} value={code}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Issue Date</label>
            <input
              type="date"
              value={invoice.issueDate}
              onChange={(e) => updateField('issueDate', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Due Date</label>
            <input
              type="date"
              value={invoice.dueDate}
              onChange={(e) => updateField('dueDate', e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* Sender & Client */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {PARTY_SECTIONS.map(({ key, title, icon: Icon, namePlaceholder }) => {
          const party = invoice[key];
          return (
            <section
              key={key}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Icon className="h-4 w-4 text-slate-500" />
                <span>{title}</span>
              </div>
              <div className="space-y-2.5">
                <input
                  type="text"
                  value={party.name}
                  onChange={(e) => updateParty(key, 'name', e.target.value)}
                  placeholder={namePlaceholder}
                  className={inputClass}
                />
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <input
                    type="email"
                    value={party.email}
                    onChange={(e) => updateParty(key, 'email', e.target.value)}
                    placeholder="Email"
                    className={inputClass}
                  />
                  <input
                    type="tel"
                    value={party.phone}
                    onChange={(e) => updateParty(key, 'phone', e.target.value)}
                    placeholder="Phone"
                    className={inputClass}
                  />
                </div>
                <textarea
                  rows={2}
                  value={party.address}
                  onChange={(e) => updateParty(key, 'address', e.target.value)}
                  placeholder="Street, city, country"
                  className={`${inputClass} resize-none`}
                />
              </div>
            </section>
          );
        })}
      </div>

      {/* Line Items */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Line Items</h2>
          <button
            type="button"
            onClick={() => addItem()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Item
          </button>
        </div>

        {invoice.items.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-200 py-6 text-center text-xs text-slate-500">
            No items yet. Click &ldquo;Add Item&rdquo; to begin.
          </p>
        ) : (
          <div className="space-y-3 sm:space-y-2.5">
            {invoice.items.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-1 gap-3 rounded-lg border border-slate-100 bg-slate-50/70 p-3 sm:grid-cols-12 sm:items-end sm:gap-2 sm:p-2.5"
              >
                <div className="sm:col-span-6">
                  <label className={labelClass}>Description</label>
                  <input
                    type="text"
                    value={item.desc}
                    onChange={(e) => updateItem(item.id, 'desc', e.target.value)}
                    placeholder="Service or product"
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Qty</label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={item.qty}
                    onChange={(e) => updateItem(item.id, 'qty', handleNumberChange(e.target.value))}
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className={labelClass}>Rate ({currencySymbol})</label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={item.rate}
                    onChange={(e) => updateItem(item.id, 'rate', handleNumberChange(e.target.value))}
                    className={inputClass}
                  />
                </div>
                <div className="flex justify-end sm:col-span-1">
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="Remove item"
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-rose-600 transition hover:bg-rose-50 sm:p-2 sm:text-slate-400 sm:hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="sm:hidden">Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Tax, Discount & Notes */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Tax Rate (%)</label>
            <input
              type="number"
              min="0"
              step="any"
              value={invoice.taxRate}
              onChange={(e) => updateField('taxRate', handleNumberChange(e.target.value))}
              placeholder="0"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Discount ({currencySymbol})</label>
            <input
              type="number"
              min="0"
              step="any"
              value={invoice.discount}
              onChange={(e) => updateField('discount', handleNumberChange(e.target.value))}
              placeholder="0"
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>Notes / Payment Terms</label>
            <textarea
              rows={3}
              value={invoice.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              placeholder="Payment instructions, bank details, or thank you note..."
              className={`${inputClass} resize-none`}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

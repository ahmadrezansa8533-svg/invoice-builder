import { formatMoney } from '../hooks/useInvoice';

const PartyBlock = ({ title, party, fallback }) => (
  <div className="min-w-0 break-words">
    <p className="mb-1.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
      {title}
    </p>
    <p className="text-sm font-semibold text-slate-900">{party.name || fallback}</p>
    {party.email && <p className="text-xs text-slate-600">{party.email}</p>}
    {party.phone && <p className="text-xs text-slate-600">{party.phone}</p>}
    {party.address && (
      <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-500">
        {party.address}
      </p>
    )}
  </div>
);

export default function InvoicePreview({ invoice, subtotal, taxAmount, total }) {
  const discountAmount = Math.max(0, Number(invoice.discount) || 0);
  const taxRate = Number(invoice.taxRate) || 0;

  return (
    <div className="invoice-sheet mx-auto flex w-full max-w-[794px] flex-col justify-between rounded-sm bg-white p-4 text-slate-800 shadow-lg ring-1 ring-slate-200 sm:p-8 lg:aspect-[210/297] lg:p-10">
      <div className="space-y-6 sm:space-y-8">
        {/* Header */}
        <header className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between sm:pb-6">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.2em] text-slate-400 uppercase">
              Invoice
            </p>
            <h2 className="mt-1 break-words text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {invoice.invoiceNumber || 'INV-001'}
            </h2>
          </div>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-left text-xs sm:gap-x-6 sm:text-right">
            <dt className="text-slate-400">Issue Date</dt>
            <dd className="font-medium text-slate-800">{invoice.issueDate || '—'}</dd>
            <dt className="text-slate-400">Due Date</dt>
            <dd className="font-medium text-slate-800">{invoice.dueDate || '—'}</dd>
            <dt className="text-slate-400">Currency</dt>
            <dd className="font-medium text-slate-800">{invoice.currency}</dd>
          </dl>
        </header>

        {/* Parties */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
          <PartyBlock title="From" party={invoice.sender} fallback="Sender Name" />
          <PartyBlock title="Bill To" party={invoice.client} fallback="Client Name" />
        </section>

        {/* Items Table */}
        <section>
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                <th className="py-2.5 pr-3">Description</th>
                <th className="print-table-cell hidden w-16 px-2 py-2.5 text-right sm:table-cell">
                  Qty
                </th>
                <th className="print-table-cell hidden w-24 px-2 py-2.5 text-right sm:table-cell">
                  Rate
                </th>
                <th className="py-2.5 pl-2 text-right sm:w-28">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoice.items.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-slate-400">
                    No line items added
                  </td>
                </tr>
              ) : (
                invoice.items.map((item) => {
                  const qty = Number(item.qty) || 0;
                  const rate = Number(item.rate) || 0;
                  return (
                    <tr key={item.id}>
                      <td className="py-3 pr-3 align-top font-medium text-slate-800">
                        <div className="break-words">
                          {item.desc || <span className="text-slate-300">Untitled item</span>}
                        </div>
                        <div className="no-print mt-0.5 text-[11px] font-normal text-slate-500 sm:hidden">
                          {qty} &times; {formatMoney(rate, invoice.currency)}
                        </div>
                      </td>
                      <td className="print-table-cell hidden px-2 py-3 text-right align-top tabular-nums text-slate-600 sm:table-cell">
                        {qty}
                      </td>
                      <td className="print-table-cell hidden px-2 py-3 text-right align-top whitespace-nowrap tabular-nums text-slate-600 sm:table-cell">
                        {formatMoney(rate, invoice.currency)}
                      </td>
                      <td className="py-3 pl-2 text-right align-top font-medium whitespace-nowrap tabular-nums text-slate-900">
                        {formatMoney(qty * rate, invoice.currency)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </section>

        {/* Totals */}
        <section className="flex justify-end">
          <dl className="w-full space-y-2 text-xs sm:max-w-64">
            <div className="flex justify-between text-slate-600">
              <dt>Subtotal</dt>
              <dd className="tabular-nums">{formatMoney(subtotal, invoice.currency)}</dd>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-slate-600">
                <dt>Discount</dt>
                <dd className="tabular-nums text-rose-600">
                  -{formatMoney(discountAmount, invoice.currency)}
                </dd>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <dt>Tax ({taxRate}%)</dt>
              <dd className="tabular-nums">{formatMoney(taxAmount, invoice.currency)}</dd>
            </div>
            <div className="flex justify-between border-t border-slate-900 pt-2.5 text-sm font-bold text-slate-900">
              <dt>Total Due</dt>
              <dd className="tabular-nums">{formatMoney(total, invoice.currency)}</dd>
            </div>
          </dl>
        </section>
      </div>

      {/* Footer Notes */}
      {invoice.notes && (
        <footer className="mt-8 border-t border-slate-200 pt-4">
          <p className="mb-1 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
            Notes
          </p>
          <p className="whitespace-pre-line break-words text-xs leading-relaxed text-slate-600">
            {invoice.notes}
          </p>
        </footer>
      )}
    </div>
  );
}

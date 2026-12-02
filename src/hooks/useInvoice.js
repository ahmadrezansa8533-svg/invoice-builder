import { useCallback, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'invoice-builder-state';
const HISTORY_STORAGE_KEY = 'invoice-builder-history';

const createId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const formatDate = (offsetDays = 0) =>
  new Date(Date.now() + offsetDays * 86_400_000).toISOString().slice(0, 10);

const roundCurrency = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

const CURRENCY_LOCALES = {
  USD: 'en-US',
  EUR: 'de-DE',
  TRY: 'tr-TR',
};

export const formatMoney = (amount, currency = 'USD') => {
  const value = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat(CURRENCY_LOCALES[currency] ?? 'en-US', {
    style: 'currency',
    currency: currency || 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

export const createEmptyItem = (overrides = {}) => ({
  id: createId(),
  desc: '',
  qty: 1,
  rate: 0,
  ...overrides,
});

export const getDefaultInvoice = () => ({
  invoiceNumber: 'INV-001',
  issueDate: formatDate(0),
  dueDate: formatDate(14),
  currency: 'USD',
  sender: { name: '', email: '', address: '', phone: '' },
  client: { name: '', email: '', address: '', phone: '' },
  items: [createEmptyItem()],
  taxRate: 0,
  discount: 0,
  notes: '',
});

export const getSampleInvoice = () => ({
  invoiceNumber: 'INV-2026-042',
  issueDate: formatDate(0),
  dueDate: formatDate(14),
  currency: 'USD',
  sender: {
    name: 'Elena Vance Studio',
    email: 'elena@vancestudio.co',
    phone: '+1 (415) 555-0194',
    address: '742 Evergreen Ave, Suite 3B\nSan Francisco, CA 94107',
  },
  client: {
    name: 'Northstar Labs Inc.',
    email: 'ap@northstarlabs.io',
    phone: '+1 (212) 555-0148',
    address: '350 Fifth Ave, Floor 24\nNew York, NY 10118',
  },
  items: [
    createEmptyItem({ desc: 'Product UI/UX Redesign (Dashboard & Onboarding)', qty: 24, rate: 120 }),
    createEmptyItem({ desc: 'Interactive Design System & Component Tokens', qty: 12, rate: 110 }),
    createEmptyItem({ desc: 'Frontend Responsive QA & Handoff', qty: 6, rate: 95 }),
  ],
  taxRate: 8.5,
  discount: 150,
  notes:
    'Payment is due within 14 days via ACH or wire transfer.\nThank you for your business!',
});

const mergeInvoiceWithDefaults = (rawInvoice) => {
  const defaults = getDefaultInvoice();
  return {
    ...defaults,
    ...rawInvoice,
    sender: { ...defaults.sender, ...rawInvoice?.sender },
    client: { ...defaults.client, ...rawInvoice?.client },
    items: Array.isArray(rawInvoice?.items)
      ? rawInvoice.items.map((item) => ({ ...item }))
      : defaults.items,
  };
};

const loadSavedInvoice = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? mergeInvoiceWithDefaults(JSON.parse(raw)) : getDefaultInvoice();
  } catch {
    return getDefaultInvoice();
  }
};

const loadSavedHistory = () => {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const calculateTotals = (inv) => {
  const rawSubtotal = (inv.items ?? []).reduce(
    (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.rate) || 0),
    0,
  );
  const discountAmount = Math.max(0, Number(inv.discount) || 0);
  const taxable = Math.max(0, rawSubtotal - discountAmount);
  const rawTax = taxable * ((Number(inv.taxRate) || 0) / 100);

  return {
    subtotal: roundCurrency(rawSubtotal),
    taxAmount: roundCurrency(rawTax),
    total: roundCurrency(taxable + rawTax),
  };
};

/**
 * Manages invoice state and history persisted in localStorage with item helpers and totals.
 */
export function useInvoice() {
  const [invoice, setInvoice] = useState(loadSavedInvoice);
  const [savedInvoices, setSavedInvoices] = useState(loadSavedHistory);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(invoice));
    } catch {
      // Ignore storage quota or private-browsing errors.
    }
  }, [invoice]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(savedInvoices));
    } catch {
      // Ignore storage quota or private-browsing errors.
    }
  }, [savedInvoices]);

  const updateField = useCallback((field, value) => {
    setInvoice((prev) => ({ ...prev, [field]: value }));
  }, []);

  const addItem = useCallback((overrides = {}) => {
    setInvoice((prev) => ({
      ...prev,
      items: [...prev.items, createEmptyItem(overrides)],
    }));
  }, []);

  const updateItem = useCallback((id, fieldOrPatch, value) => {
    const patch = typeof fieldOrPatch === 'string' ? { [fieldOrPatch]: value } : fieldOrPatch;
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }, []);

  const removeItem = useCallback((id) => {
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
  }, []);

  const resetInvoice = useCallback(() => {
    setInvoice(getDefaultInvoice());
  }, []);

  const fillSampleInvoice = useCallback(() => {
    setInvoice(getSampleInvoice());
  }, []);

  const { subtotal, taxAmount, total } = useMemo(() => calculateTotals(invoice), [invoice]);

  const saveCurrentInvoice = useCallback(() => {
    const snapshot = mergeInvoiceWithDefaults(invoice);
    const entry = {
      id: createId(),
      savedAt: new Date().toISOString(),
      total: calculateTotals(snapshot).total,
      invoice: snapshot,
    };
    setSavedInvoices((prev) => [entry, ...prev]);
    return entry;
  }, [invoice]);

  const loadInvoice = useCallback(
    (id) => {
      const target = savedInvoices.find((entry) => entry.id === id);
      if (target?.invoice) {
        setInvoice(mergeInvoiceWithDefaults(target.invoice));
      }
    },
    [savedInvoices],
  );

  const deleteInvoice = useCallback((id) => {
    setSavedInvoices((prev) => prev.filter((entry) => entry.id !== id));
  }, []);

  return {
    invoice,
    setInvoice,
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
  };
}

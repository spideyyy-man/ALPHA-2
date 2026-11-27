import { useCallback, useEffect, useMemo, useState } from 'react';
import { FinishId, FINISH_SWATCHES, PRODUCT_MAP } from '../catalog/products';

export interface BagLineItem {
  key: string;
  productId: string;
  finish: FinishId;
  quantity: number;
}

export interface DemoOrderReceipt {
  orderCode: string;
  createdAt: string;
  itemCount: number;
  subtotal: number;
}

const BAG_STORAGE_KEY = 'alpha2.residenceBag.v1';
const SAVED_STORAGE_KEY = 'alpha2.savedObjects.v1';

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useCommerce() {
  const [items, setItems] = useState<BagLineItem[]>(() =>
    readStorage<BagLineItem[]>(BAG_STORAGE_KEY, [])
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readStorage<string[]>(SAVED_STORAGE_KEY, [])
  );
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [receipt, setReceipt] = useState<DemoOrderReceipt | null>(null);
  const [lastAddedToast, setLastAddedToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore private-browsing storage quota errors
    }
  }, [items]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore private-browsing storage quota errors
    }
  }, [savedIds]);

  const addItem = useCallback((productId: string, finish: FinishId, openDrawer = true) => {
    const product = PRODUCT_MAP[productId];
    if (!product) return;
    const validFinish = product.availableFinishes.includes(finish)
      ? finish
      : product.defaultFinish;
    const key = `${productId}::${validFinish}`;

    setReceipt(null);
    setItems((prev) => {
      const existing = prev.find((line) => line.key === key);
      if (existing) {
        return prev.map((line) =>
          line.key === key ? { ...line, quantity: Math.min(8, line.quantity + 1) } : line
        );
      }
      return [...prev, { key, productId, finish: validFinish, quantity: 1 }];
    });

    const finishLabel = FINISH_SWATCHES[validFinish]?.name ?? validFinish;
    setLastAddedToast(`${product.name} (${finishLabel}) added to Residence Bag`);
    if (openDrawer) {
      setIsBagOpen(true);
    }
  }, []);

  const updateQuantity = useCallback((key: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((line) =>
          line.key === key ? { ...line, quantity: Math.min(8, line.quantity + delta) } : line
        )
        .filter((line) => line.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((line) => line.key !== key));
  }, []);

  const clearBag = useCallback(() => {
    setItems([]);
  }, []);

  const toggleSaved = useCallback((productId: string) => {
    setSavedIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }, []);

  const totalCount = useMemo(
    () => items.reduce((sum, line) => sum + line.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () =>
      items.reduce((sum, line) => {
        const product = PRODUCT_MAP[line.productId];
        return sum + (product ? product.price * line.quantity : 0);
      }, 0),
    [items]
  );

  const submitDemoOrder = useCallback(() => {
    if (items.length === 0) return;
    const code = `ALP-${Math.floor(100000 + Math.random() * 900000)}`;
    setReceipt({
      orderCode: code,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      itemCount: totalCount,
      subtotal,
    });
    setItems([]);
  }, [items.length, subtotal, totalCount]);

  const dismissToast = useCallback(() => setLastAddedToast(null), []);

  return {
    items,
    savedIds,
    isBagOpen,
    setIsBagOpen,
    receipt,
    setReceipt,
    lastAddedToast,
    dismissToast,
    totalCount,
    subtotal,
    addItem,
    updateQuantity,
    removeItem,
    clearBag,
    toggleSaved,
    submitDemoOrder,
  };
}

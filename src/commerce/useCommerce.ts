import { useCallback, useEffect, useMemo, useState } from 'react';
import { FinishId, FINISH_SWATCHES, PRODUCT_MAP } from '../catalog/products';

export interface BagLineItem {
  key: string;
  productId: string;
  finish: FinishId;
  quantity: number;
}

const BAG_STORAGE_KEY = 'alpha2.residenceBag.v1';
const SAVED_STORAGE_KEY = 'alpha2.savedObjects.v1';
const MAX_LINE_QUANTITY = 8;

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

function sanitizeStoredItems(raw: BagLineItem[]): BagLineItem[] {
  if (!Array.isArray(raw)) return [];
  const merged = new Map<string, BagLineItem>();
  for (const item of raw) {
    if (!item || typeof item.productId !== 'string') continue;
    const product = PRODUCT_MAP[item.productId];
    if (!product) continue;
    const validFinish = product.availableFinishes.includes(item.finish)
      ? item.finish
      : product.defaultFinish;
    const qty = Math.max(1, Math.min(MAX_LINE_QUANTITY, Math.floor(Number(item.quantity) || 1)));
    const key = `${product.id}::${validFinish}`;
    const existing = merged.get(key);
    if (existing) {
      existing.quantity = Math.min(MAX_LINE_QUANTITY, existing.quantity + qty);
    } else {
      merged.set(key, { key, productId: product.id, finish: validFinish, quantity: qty });
    }
  }
  return Array.from(merged.values());
}

export function useCommerce() {
  const [items, setItems] = useState<BagLineItem[]>(() =>
    sanitizeStoredItems(readStorage<BagLineItem[]>(BAG_STORAGE_KEY, []))
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readStorage<string[]>(SAVED_STORAGE_KEY, [])
  );
  const [isBagOpen, setIsBagOpen] = useState(false);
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

  const addItem = useCallback(
    (productId: string, finish: FinishId, openDrawer = true, quantity = 1) => {
      const product = PRODUCT_MAP[productId];
      if (!product) return;
      const validFinish = product.availableFinishes.includes(finish)
        ? finish
        : product.defaultFinish;
      const safeQty = Math.max(1, Math.min(MAX_LINE_QUANTITY, Math.floor(quantity)));
      const key = `${productId}::${validFinish}`;

      setItems((prev) => {
        const existing = prev.find((line) => line.key === key);
        if (existing) {
          return prev.map((line) =>
            line.key === key
              ? { ...line, quantity: Math.min(MAX_LINE_QUANTITY, line.quantity + safeQty) }
              : line
          );
        }
        return [...prev, { key, productId, finish: validFinish, quantity: safeQty }];
      });

      const finishLabel = FINISH_SWATCHES[validFinish]?.name ?? validFinish;
      setLastAddedToast(
        `${product.name} (${finishLabel})${safeQty > 1 ? ` ×${safeQty}` : ''} added to Cart`
      );
      if (openDrawer) {
        setIsBagOpen(true);
      }
    },
    []
  );

  const addBundle = useCallback(
    (entries: Array<{ productId: string; finish: FinishId; quantity?: number }>, openDrawer = true) => {
      const validEntries = entries.filter((e) => Boolean(PRODUCT_MAP[e.productId]));
      if (validEntries.length === 0) return;

      setItems((prev) => {
        const next = [...prev];
        for (const entry of validEntries) {
          const product = PRODUCT_MAP[entry.productId];
          if (!product) continue;
          const validFinish = product.availableFinishes.includes(entry.finish)
            ? entry.finish
            : product.defaultFinish;
          const safeQty = Math.max(1, Math.min(MAX_LINE_QUANTITY, Math.floor(entry.quantity ?? 1)));
          const key = `${product.id}::${validFinish}`;
          const existingIdx = next.findIndex((line) => line.key === key);
          if (existingIdx >= 0) {
            next[existingIdx] = {
              ...next[existingIdx],
              quantity: Math.min(MAX_LINE_QUANTITY, next[existingIdx].quantity + safeQty),
            };
          } else {
            next.push({ key, productId: product.id, finish: validFinish, quantity: safeQty });
          }
        }
        return next;
      });

      setLastAddedToast(
        validEntries.length === 1
          ? `${PRODUCT_MAP[validEntries[0].productId].name} configuration added to Cart`
          : `${validEntries.length} configured ALPHA instruments added to Cart`
      );
      if (openDrawer) {
        setIsBagOpen(true);
      }
    },
    []
  );

  const updateQuantity = useCallback((key: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((line) =>
          line.key === key
            ? { ...line, quantity: Math.min(MAX_LINE_QUANTITY, line.quantity + delta) }
            : line
        )
        .filter((line) => line.quantity > 0)
    );
  }, []);

  const setItemQuantity = useCallback((key: string, nextQty: number) => {
    const safe = Math.floor(Number(nextQty));
    if (Number.isNaN(safe) || safe <= 0) {
      setItems((prev) => prev.filter((line) => line.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((line) =>
        line.key === key ? { ...line, quantity: Math.min(MAX_LINE_QUANTITY, safe) } : line
      )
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

  const dismissToast = useCallback(() => setLastAddedToast(null), []);

  return {
    items,
    savedIds,
    isBagOpen,
    setIsBagOpen,
    lastAddedToast,
    dismissToast,
    totalCount,
    subtotal,
    addItem,
    addBundle,
    updateQuantity,
    setItemQuantity,
    removeItem,
    clearBag,
    toggleSaved,
  };
}

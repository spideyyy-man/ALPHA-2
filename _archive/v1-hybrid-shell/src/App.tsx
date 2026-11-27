import { useState, useRef, useEffect, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Navbar } from './components/sections/Navbar';
import { OwnershipSection } from './components/sections/OwnershipSection';
import { CommerceOverlays } from './components/sections/CommerceOverlays';
import { WorldCanvas } from './components/world/WorldCanvas';
import { DebugOverlay } from './components/world/DebugStats';
import { SilenceOverlay } from './components/overlays/SilenceOverlay';
import { MonolithOverlay } from './components/overlays/MonolithOverlay';
import { WorldsOverlay } from './components/overlays/WorldsOverlay';
import { ExhibitionOverlay } from './components/overlays/ExhibitionOverlay';
import { AtelierOverlay } from './components/overlays/AtelierOverlay';
import { ProductFocusPanel } from './components/overlays/ProductFocusPanel';
import { CollectionIndex } from './components/overlays/CollectionIndex';
import { Fallback2D } from './components/3d/Fallback2D';
import { Cursor } from './components/ui/Cursor';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { useReducedMotion } from './hooks/useReducedMotion';
import { acousticEngine } from './utils/audioEngine';
import { ALPHA_PRODUCTS } from './data/productData';
import { world } from './world/state';
import {
  STATIONS,
  StationId,
  StudioViewPreset,
  stationAt,
  exhibitIndexAt,
  progressForExhibit,
  worldPhaseAt,
  progressForWorldPhase,
  scrollYFor,
} from './world/journey';
import { getInitialQualityTier } from './world/quality';
import {
  MaterialFinish,
  AcousticGrilleMaterial,
  SpeakerFormFactor,
  ProductCategory,
  ProductItem,
} from './types';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const dragRotationRef = useRef({ x: 0, y: 0 });
  const isReducedMotion = useReducedMotion();

  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [isTablet, setIsTablet] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.innerWidth >= 768 && window.innerWidth < 1080
      : false
  );
  const [hasWebGLError, setHasWebGLError] = useState<boolean>(false);
  const [isFallback2D, setIsFallback2D] = useState<boolean>(false);

  const isDebug =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('debug') === '1';

  const mode: 'immersive' | 'flow' =
    isFallback2D || hasWebGLError ? 'flow' : 'immersive';

  // Authoritative 5-Act World & Collections Gallery State
  const [station, setStation] = useState<StationId>('silence');
  const [currentExhibit, setCurrentExhibit] = useState<number>(0);
  const [hoveredExhibit, setHoveredExhibit] = useState<number | null>(null);
  const [hoveredArchDetail, setHoveredArchDetail] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [focusedProductId, setFocusedProductId] = useState<string | null>(null);
  const [focusFinish, setFocusFinish] = useState<MaterialFinish>('carbon');
  const [focusCutaway, setFocusCutaway] = useState<boolean>(false);
  const [focusZoom, setFocusZoom] = useState<number>(1.0);
  const [isIndexOpen, setIsIndexOpen] = useState<boolean>(false);

  // Studio Design Lab State
  const [finish, setFinish] = useState<MaterialFinish>('carbon');
  const [grilleMaterial, setGrilleMaterial] =
    useState<AcousticGrilleMaterial>('anodized');
  const [formFactor, setFormFactor] = useState<SpeakerFormFactor>('monolith');
  const [studioView, setStudioView] = useState<StudioViewPreset>('hero');
  const [worldPhase, setWorldPhase] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [soundVolume, setSoundVolume] = useState<number>(() =>
    acousticEngine.getVolume()
  );

  // Discovery, Comparison & Saved State
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [inspectedProduct, setInspectedProduct] = useState<ProductItem | null>(
    null
  );
  const [isWishlistOpen, setIsWishlistOpen] = useState<boolean>(false);
  const [isCompareOpen, setIsCompareOpen] = useState<boolean>(false);

  useEffect(() => {
    world.reduced = isReducedMotion;
  }, [isReducedMotion]);

  useEffect(() => {
    world.isMobile = isMobile;
    world.isTablet = isTablet;
    world.quality = getInitialQualityTier(isMobile);
  }, [isMobile, isTablet]);

  useEffect(() => {
    world.studio.view = studioView;
  }, [studioView]);

  useEffect(() => {
    world.focus.cutaway = focusCutaway;
  }, [focusCutaway]);

  useEffect(() => {
    world.focus.zoom = focusZoom;
  }, [focusZoom]);

  useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth;
      setIsMobile(w < 768);
      setIsTablet(w >= 768 && w < 1080);
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // WebGL Support Detection
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl =
        canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        setHasWebGLError(true);
      }
    } catch {
      setHasWebGLError(true);
    }
    return () => {
      acousticEngine.dispose();
    };
  }, []);

  useSmoothScroll(mode === 'immersive');

  const focusedProduct = focusedProductId
    ? ALPHA_PRODUCTS.find((p) => p.id === focusedProductId) ?? null
    : null;
  const focusedIndex = focusedProduct
    ? ALPHA_PRODUCTS.findIndex((p) => p.id === focusedProduct.id)
    : -1;

  const resetDragRotation = useCallback(() => {
    dragRotationRef.current.x = 0;
    dragRotationRef.current.y = 0;
    world.focus.zoom = 1.0;
    setFocusZoom(1.0);
  }, []);

  const stationRef = useRef<StationId>('silence');
  const exhibitRef = useRef<number>(0);
  const worldPhaseRef = useRef<number>(0);

  const syncStateFromProgress = useCallback((p: number) => {
    world.progress = p;

    const nextStation = stationAt(p);
    if (nextStation !== stationRef.current) {
      stationRef.current = nextStation;
      world.station = nextStation;
      setStation(nextStation);
      if (nextStation !== 'exhibition') {
        setHoveredExhibit(null);
        setHoveredArchDetail(null);
        if (world.focus.active) {
          setFocusedProductId(null);
          setFocusCutaway(false);
          setFocusZoom(1.0);
          world.focus.active = false;
          world.focus.index = -1;
          world.focus.cutaway = false;
          world.focus.zoom = 1.0;
        }
      }
      if (nextStation !== 'atelier' && world.studio.view !== 'hero') {
        world.studio.view = 'hero';
        setStudioView('hero');
      }
    }

    if (nextStation === 'worlds') {
      const nextWorld = worldPhaseAt(p);
      if (nextWorld !== worldPhaseRef.current) {
        worldPhaseRef.current = nextWorld;
        setWorldPhase(nextWorld);
      }
    }

    if (nextStation === 'exhibition' && !world.focus.active) {
      const nextEx = exhibitIndexAt(p);
      if (nextEx !== exhibitRef.current) {
        exhibitRef.current = nextEx;
        setCurrentExhibit(nextEx);
      }
    }
  }, []);

  const openFocusAtIndex = useCallback(
    (index: number, opts?: { cutaway?: boolean }) => {
      const prod = ALPHA_PRODUCTS[index];
      if (!prod) return;
      resetDragRotation();
      setFocusedProductId(prod.id);
      setFocusFinish(prod.defaultFinish);
      const cut = Boolean(opts?.cutaway);
      setFocusCutaway(cut);
      setHoveredExhibit(null);
      exhibitRef.current = index;
      setCurrentExhibit(index);
      world.focus.active = true;
      world.focus.index = index;
      world.focus.cutaway = cut;
      world.focus.zoom = 1.0;
    },
    [resetDragRotation]
  );

  // Bulletproof Back-to-Collection restoration: preserves selected product, camera & scroll anchor
  const closeFocus = useCallback(() => {
    const returnIdx = world.focus.index;
    setFocusedProductId(null);
    setFocusCutaway(false);
    setFocusZoom(1.0);
    world.focus.active = false;
    world.focus.index = -1;
    world.focus.cutaway = false;
    world.focus.zoom = 1.0;
    resetDragRotation();

    if (returnIdx >= 0 && mode === 'immersive') {
      const restP = progressForExhibit(returnIdx);
      const targetY = scrollYFor(restP);
      exhibitRef.current = returnIdx;
      setCurrentExhibit(returnIdx);
      window.lenis?.scrollTo(targetY, { immediate: true });
      window.scrollTo(0, targetY);
      syncStateFromProgress(restP);
      tlRef.current?.progress(restP);
      ScrollTrigger.update();
    }
  }, [mode, resetDragRotation, syncStateFromProgress]);

  const cycleFocus = useCallback(
    (delta: number) => {
      if (focusedIndex < 0) return;
      const next =
        (focusedIndex + delta + ALPHA_PRODUCTS.length) % ALPHA_PRODUCTS.length;
      openFocusAtIndex(next, { cutaway: focusCutaway });
    },
    [focusedIndex, focusCutaway, openFocusAtIndex]
  );

  const goToProgress = useCallback(
    (p: number, immediate = false) => {
      if (mode === 'flow') {
        const stId = stationAt(p);
        const anchor = document.querySelector(`[data-overlay="${stId}"]`);
        anchor?.scrollIntoView({ behavior: immediate ? 'instant' : 'smooth' });
        return;
      }

      const targetY = scrollYFor(p);
      if (immediate || isReducedMotion) {
        if (window.lenis) {
          window.lenis.scrollTo(targetY, { immediate: true });
        }
        window.scrollTo(0, targetY);
        syncStateFromProgress(p);
        tlRef.current?.progress(p);
        ScrollTrigger.update();
      } else if (window.lenis) {
        window.lenis.scrollTo(targetY, { duration: 0.92 });
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    },
    [mode, isReducedMotion, syncStateFromProgress]
  );

  const handleSelectExhibit = useCallback(
    (idx: number, immediate = false) => {
      const clamped =
        ((idx % ALPHA_PRODUCTS.length) + ALPHA_PRODUCTS.length) %
        ALPHA_PRODUCTS.length;
      exhibitRef.current = clamped;
      setCurrentExhibit(clamped);
      goToProgress(progressForExhibit(clamped), immediate);
    },
    [goToProgress]
  );

  const goToStation = useCallback(
    (id: StationId, opts?: { immediate?: boolean }) => {
      if (world.focus.active) {
        setFocusedProductId(null);
        setFocusCutaway(false);
        setFocusZoom(1.0);
        world.focus.active = false;
        world.focus.index = -1;
        world.focus.cutaway = false;
        world.focus.zoom = 1.0;
        resetDragRotation();
      }
      const st = STATIONS.find((s) => s.id === id);
      if (!st) return;
      goToProgress(st.rest, opts?.immediate ?? false);
    },
    [goToProgress, resetDragRotation]
  );

  const handleLocateInWorld = useCallback(
    (index: number) => {
      setIsIndexOpen(false);
      const dwellP = progressForExhibit(index);
      if (mode === 'immersive' && window.lenis && !isReducedMotion) {
        const targetY = scrollYFor(dwellP);
        let focused = false;
        const triggerFocus = () => {
          if (focused) return;
          focused = true;
          openFocusAtIndex(index);
        };
        window.lenis.scrollTo(targetY, {
          duration: 1.0,
          onComplete: triggerFocus,
        });
        window.setTimeout(triggerFocus, 1300);
      } else {
        goToProgress(dwellP, true);
        openFocusAtIndex(index);
      }
    },
    [mode, isReducedMotion, goToProgress, openFocusAtIndex]
  );

  // Expose window.__alpha deterministic API for testing & inspection
  useEffect(() => {
    window.__alpha = {
      goTo: (id: string, opts?: { immediate?: boolean }) => {
        goToStation(id as StationId, opts);
      },
      focusProduct: (id: string) => {
        const idx = ALPHA_PRODUCTS.findIndex((p) => p.id === id);
        if (idx >= 0) {
          goToProgress(progressForExhibit(idx), true);
          openFocusAtIndex(idx);
        }
      },
      selectExhibit: (idx: number, immediate = false) => {
        handleSelectExhibit(idx, immediate);
      },
      getWorldState: () => ({
        station: world.station,
        progress: world.progress,
        quality: world.quality,
        isMobile: world.isMobile,
        isTablet: world.isTablet,
        activeCoord: world.exhibition.activeCoord,
        rippleTriggerTime: world.exhibition.rippleTriggerTime,
        focusActive: world.focus.active,
        focusIndex: world.focus.index,
        focusZoom: world.focus.zoom,
      }),
    };
    return () => {
      delete window.__alpha;
    };
  }, [goToStation, goToProgress, openFocusAtIndex, handleSelectExhibit]);

  // Single Authoritative ScrollTrigger Journey Timeline
  useGSAP(
    () => {
      if (mode !== 'immersive') return;

      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: 'none' },
      });
      tlRef.current = tl;

      const WINDOWS: Record<StationId, { fadeIn: number; fadeOut: number }> = {
        silence: { fadeIn: 0, fadeOut: 0.036 },
        monolith: { fadeIn: 0.068, fadeOut: 0.282 },
        worlds: { fadeIn: 0.305, fadeOut: 0.594 },
        exhibition: { fadeIn: 0.602, fadeOut: 0.836 },
        atelier: { fadeIn: 0.848, fadeOut: 0.975 },
      };

      STATIONS.forEach((st) => {
        const el = document.querySelector(
          `[data-overlay="${st.id}"]`
        ) as HTMLElement | null;
        if (!el) return;

        const { fadeIn, fadeOut } = WINDOWS[st.id];
        const kineticWords = el.querySelectorAll('[data-kinetic-word]');

        if (st.id === 'silence') {
          gsap.set(el, { autoAlpha: 1 });
          if (!isReducedMotion && kineticWords.length > 0) {
            tl.to(
              kineticWords,
              {
                y: -16,
                opacity: 0,
                letterSpacing: '0.06em',
                duration: 0.032,
                stagger: 0.004,
                ease: 'power2.in',
              },
              0.032
            );
          }
          tl.to(el, { autoAlpha: 0, duration: 0.014 }, fadeOut);
        } else {
          gsap.set(el, { autoAlpha: 0 });
          tl.fromTo(
            el,
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.014 },
            fadeIn
          );

          if (!isReducedMotion && kineticWords.length > 0) {
            const isWeight = st.id === 'monolith';
            tl.fromTo(
              kineticWords,
              {
                yPercent: isWeight ? 115 : 102,
                rotateX: isWeight ? -44 : -28,
                opacity: 0,
              },
              {
                yPercent: 0,
                rotateX: 0,
                opacity: 1,
                duration: isWeight ? 0.028 : 0.02,
                stagger: isWeight ? 0.005 : 0.0035,
                ease: isWeight ? 'power4.out' : 'power3.out',
              },
              fadeIn
            );
          }

          tl.to(el, { autoAlpha: 0, duration: 0.014 }, fadeOut);
        }
      });

      tl.set({}, {}, 1);

      const trigger = ScrollTrigger.create({
        trigger: '#journey',
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        animation: tl,
        onUpdate: (self) => {
          syncStateFromProgress(self.progress);
        },
      });

      return () => {
        trigger.kill();
        tl.kill();
      };
    },
    {
      scope: containerRef,
      dependencies: [mode, isMobile, isTablet, isReducedMotion],
      revertOnUpdate: true,
    }
  );

  useEffect(() => {
    ScrollTrigger.refresh();
  }, [mode]);

  const pendingModeStationRef = useRef<StationId | null>(null);

  const handleToggleFallback = useCallback(() => {
    pendingModeStationRef.current = stationRef.current;
    setIsFallback2D((prev) => !prev);
  }, []);

  useEffect(() => {
    const stId = pendingModeStationRef.current;
    if (!stId) return;
    pendingModeStationRef.current = null;
    let raf1 = 0;
    let raf2 = 0;
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        if (isFallback2D) {
          const anchor = document.querySelector(`[data-overlay="${stId}"]`);
          anchor?.scrollIntoView({ behavior: 'instant' });
        } else {
          ScrollTrigger.refresh();
          const st = STATIONS.find((s) => s.id === stId);
          const rest = st?.rest ?? 0;
          const targetY = scrollYFor(rest);
          window.lenis?.scrollTo(targetY, { immediate: true });
          window.scrollTo(0, targetY);
          syncStateFromProgress(rest);
          tlRef.current?.progress(rest);
          ScrollTrigger.update();
        }
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [isFallback2D, syncStateFromProgress]);

  const handleChangeVolume = (val: number) => {
    setSoundVolume(val);
    acousticEngine.setVolume(val);
  };

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      world.audio.enabled = next;
      if (next) {
        acousticEngine.start(world.frequency);
      } else {
        acousticEngine.stop();
      }
      return next;
    });
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleToggleCompare = (productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), productId];
      }
      return [...prev, productId];
    });
  };

  const handleConfigureInStudio = useCallback(
    (
      product: ProductItem,
      selectedFinish: MaterialFinish,
      preset: StudioViewPreset = 'hero'
    ) => {
      setFormFactor(product.formFactor);
      setFinish(selectedFinish);
      setStudioView(preset);
      world.studio.view = preset;
      resetDragRotation();
      if (world.focus.active) {
        setFocusedProductId(null);
        setFocusCutaway(false);
        setFocusZoom(1.0);
        world.focus.active = false;
        world.focus.index = -1;
        world.focus.cutaway = false;
        world.focus.zoom = 1.0;
      }
      goToStation('atelier');
    },
    [goToStation, resetDragRotation]
  );

  const anyModalOpen =
    isIndexOpen ||
    isWishlistOpen ||
    isCompareOpen ||
    inspectedProduct !== null;

  return (
    <div
      ref={containerRef}
      className="relative min-h-screen w-full bg-[#0b0e13] text-[#f1ece2] overflow-x-hidden"
    >
      <div className="fixed inset-0 z-15 world-vignette pointer-events-none" />
      <Cursor />
      {isDebug && <DebugOverlay />}

      <Navbar
        station={station}
        soundEnabled={soundEnabled}
        soundVolume={soundVolume}
        onChangeVolume={handleChangeVolume}
        onToggleSound={handleToggleSound}
        isFallback2D={isFallback2D}
        onToggleFallback={handleToggleFallback}
        wishlistCount={wishlistIds.length}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        compareCount={compareIds.length}
        onOpenCompare={() => setIsCompareOpen(true)}
        onNavigateStation={(id) => goToStation(id)}
      />

      {/* 3D Resonance World & Hybrid Architectural Gallery Canvas */}
      {mode === 'immersive' && (
        <WorldCanvas
          activeStation={station}
          finish={finish}
          grilleMaterial={grilleMaterial}
          formFactor={formFactor}
          studioView={studioView}
          activeCategory={activeCategory}
          currentExhibit={currentExhibit}
          focusedIndex={focusedIndex}
          focusFinish={focusFinish}
          focusCutaway={focusCutaway}
          onFocusProduct={openFocusAtIndex}
          onSelectExhibit={(idx) => handleSelectExhibit(idx, false)}
          onHoverExhibitChange={setHoveredExhibit}
          onHoverArchDetail={setHoveredArchDetail}
          onFocusZoomChange={setFocusZoom}
          onSelectFinish={setFinish}
          isFocusActive={focusedProduct !== null}
          soundEnabled={soundEnabled}
          frequency={world.frequency}
          isDebug={isDebug}
          dragRotationRef={dragRotationRef}
          paused={anyModalOpen}
        />
      )}

      {/* Overlay Layer */}
      <div
        className={
          mode === 'immersive'
            ? 'fixed inset-0 z-20 pointer-events-none'
            : 'relative z-20 flex flex-col'
        }
      >
        <SilenceOverlay
          mode={mode}
          onOpenIndex={() => setIsIndexOpen(true)}
          onExploreFlagship={() => goToStation('monolith')}
        />
        <MonolithOverlay
          mode={mode}
          onInspectCutaway={() =>
            handleConfigureInStudio(ALPHA_PRODUCTS[0], 'titanium', 'cutaway')
          }
          onCustomizeInStudio={() =>
            handleConfigureInStudio(ALPHA_PRODUCTS[0], 'titanium', 'hero')
          }
          onInspectFullSpecs={(p) => setInspectedProduct(p ?? ALPHA_PRODUCTS[0])}
        />
        {mode === 'flow' && (
          <section className="px-5 sm:px-10 lg:px-16 py-12 border-t border-[#f1ece2]/10 pointer-events-auto">
            <div className="max-w-4xl mx-auto">
              <Fallback2D finish={finish} explosionProgress={0.72} />
            </div>
          </section>
        )}
        <WorldsOverlay
          mode={mode}
          worldPhase={worldPhase}
          onGoToWorld={(idx) => goToProgress(progressForWorldPhase(idx))}
          onLocateInPlaza={handleLocateInWorld}
          onInspectProduct={(p) => setInspectedProduct(p)}
        />
        <ExhibitionOverlay
          mode={mode}
          isActiveStation={station === 'exhibition'}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          currentExhibit={currentExhibit}
          hoveredExhibit={hoveredExhibit}
          hoveredArchDetail={hoveredArchDetail}
          onGoToExhibit={(idx) => handleSelectExhibit(idx, false)}
          onFocusCurrent={() => openFocusAtIndex(currentExhibit)}
          onConfigureInStudio={(p, f) => handleConfigureInStudio(p, f, 'hero')}
          onOpenIndex={() => setIsIndexOpen(true)}
          onInspectProduct={(p) => setInspectedProduct(p)}
          isFocusActive={focusedProduct !== null}
          isModalOpen={anyModalOpen}
        />
        <AtelierOverlay
          mode={mode}
          formFactor={formFactor}
          onSelectFormFactor={(ff) => {
            setFormFactor(ff);
            resetDragRotation();
          }}
          currentFinish={finish}
          onSelectFinish={setFinish}
          grilleMaterial={grilleMaterial}
          onSelectGrilleMaterial={setGrilleMaterial}
          studioView={studioView}
          onSelectStudioView={(view) => {
            setStudioView(view);
            if (view !== 'hero') resetDragRotation();
          }}
          onResetRotation={resetDragRotation}
          onInspectProduct={(p) => setInspectedProduct(p)}
        />
      </div>

      {/* Authoritative Scroll Journey Spacer */}
      {mode === 'immersive' && (
        <div
          id="journey"
          className="relative w-full pointer-events-none"
          style={{ height: isMobile ? '1140vh' : '1320vh' }}
        >
          {STATIONS.map((st) => (
            <div
              key={st.id}
              data-station-anchor={st.id}
              style={{
                position: 'absolute',
                top: `${st.start * 100}%`,
                height: `${(st.end - st.start) * 100}%`,
                width: '100%',
              }}
            />
          ))}
        </div>
      )}

      {/* Ownership & Care Closing Section */}
      <OwnershipSection onGoToStudio={() => goToStation('atelier')} />

      {/* Dedicated 360° Product Inspection Controller */}
      <ProductFocusPanel
        product={focusedProduct}
        focusFinish={focusFinish}
        focusCutaway={focusCutaway}
        focusZoom={focusZoom}
        onChangeFinish={setFocusFinish}
        onToggleCutaway={() => setFocusCutaway((prev) => !prev)}
        onChangeZoom={(z) => {
          world.focus.zoom = z;
          setFocusZoom(z);
        }}
        onResetRotation={resetDragRotation}
        isWishlisted={
          focusedProduct ? wishlistIds.includes(focusedProduct.id) : false
        }
        isCompared={
          focusedProduct ? compareIds.includes(focusedProduct.id) : false
        }
        onToggleWishlist={handleToggleWishlist}
        onToggleCompare={handleToggleCompare}
        onOpenFullSpecs={(p) => setInspectedProduct(p)}
        onConfigureInAtelier={(p, f) => handleConfigureInStudio(p, f, 'hero')}
        onCycleProduct={cycleFocus}
        onClose={closeFocus}
      />

      {/* Collection Directory Drawer */}
      <CollectionIndex
        isOpen={isIndexOpen}
        onClose={() => setIsIndexOpen(false)}
        wishlistIds={wishlistIds}
        onToggleWishlist={handleToggleWishlist}
        compareIds={compareIds}
        onToggleCompare={handleToggleCompare}
        onOpenCompareModal={() => {
          setIsIndexOpen(false);
          setIsCompareOpen(true);
        }}
        onInspectProduct={(p) => {
          setIsIndexOpen(false);
          setInspectedProduct(p);
        }}
        onLocateInWorld={handleLocateInWorld}
      />

      {/* Spec Sheet, Comparison & Saved Systems Overlays */}
      <CommerceOverlays
        inspectedProduct={inspectedProduct}
        onCloseInspect={() => setInspectedProduct(null)}
        onSync3DStage={(product, selectedFinish) => {
          setFormFactor(product.formFactor);
          setFinish(selectedFinish);
        }}
        onConfigureInStudio={(product, selectedFinish) =>
          handleConfigureInStudio(product, selectedFinish, 'hero')
        }
        onLocateInWorld={handleLocateInWorld}
        wishlistIds={wishlistIds}
        isWishlistOpen={isWishlistOpen}
        onCloseWishlist={() => setIsWishlistOpen(false)}
        onToggleWishlist={handleToggleWishlist}
        compareIds={compareIds}
        isCompareOpen={isCompareOpen}
        onCloseCompare={() => setIsCompareOpen(false)}
        onToggleCompare={handleToggleCompare}
      />
    </div>
  );
}

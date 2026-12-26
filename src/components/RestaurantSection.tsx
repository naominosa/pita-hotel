"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, type Variants } from "framer-motion";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Layers,
  Minus,
  Plus,
  ShoppingBag,
  X,
  Zap,
} from "lucide-react";
import { useCart } from "@/store/cart";
import { naira } from "@/lib/config";
import { categories } from "@/lib/menu";

const slide: Variants = {
  enter: (d: number) => ({ x: d > 0 ? 220 : -220, opacity: 0, rotate: d > 0 ? 18 : -18 }),
  center: { x: 0, opacity: 1, rotate: 0 },
  exit: (d: number) => ({ x: d > 0 ? -220 : 220, opacity: 0, rotate: d > 0 ? -18 : 18 }),
};

export default function RestaurantSection() {
  const [mode, setMode] = useState<"swipe" | "easy">("swipe");
  const [toast, setToast] = useState(false);
  const [catIndex, setCatIndex] = useState(0);
  const [dishIndex, setDishIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [sheet, setSheet] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [added, setAdded] = useState(false);
  const [mounted, setMounted] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.35 });

  const add = useCart((s) => s.add);
  const remove = useCart((s) => s.remove);
  const items = useCart((s) => s.items);
  const setOpen = useCart((s) => s.setOpen);

  const cat = categories[catIndex];
  const dish = cat.dishes[dishIndex];
  const image = `/menu/${dish.id}.jpg`;
  const count = mounted ? items.reduce((a, b) => a + b.qty, 0) : 0;
  const qtyOf = (id: string) => (mounted ? items.find((i) => i.id === id)?.qty ?? 0 : 0);

  const chosen = cat.extras.filter((e) => picked.includes(e.id));
  const sheetTotal = dish.price + chosen.reduce((a, b) => a + b.price, 0);

  useEffect(() => {
    setMounted(true);
  }, []);

  // small hint pops up once when the restaurant section comes into view
  useEffect(() => {
    if (!inView) return;
    setToast(true);
    const t = setTimeout(() => setToast(false), 9000);
    return () => clearTimeout(t);
  }, [inView]);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1300);
    return () => clearTimeout(t);
  }, [added]);

  function switchMode(m: "swipe" | "easy") {
    setMode(m);
    setToast(false);
    setSheet(false);
  }

  function go(d: number) {
    setDir(d);
    setDishIndex((i) => (i + d + cat.dishes.length) % cat.dishes.length);
    setPicked([]);
    setSheet(false);
  }

  function pickCategory(i: number) {
    setCatIndex(i);
    setDishIndex(0);
    setDir(1);
    setPicked([]);
    setSheet(false);
  }

  function addPlain() {
    add({ id: dish.id, name: dish.name, price: dish.price, image });
    setAdded(true);
  }

  function confirmExtras() {
    const id = chosen.length ? `${dish.id}:${chosen.map((e) => e.id).join(",")}` : dish.id;
    const name = chosen.length
      ? `${dish.name} (+ ${chosen.map((e) => e.name).join(", ")})`
      : dish.name;
    add({ id, name, price: sheetTotal, image });
    setSheet(false);
    setPicked([]);
    setAdded(true);
  }

  function toggleExtra(id: string) {
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  }

  return (
    <section
      id="dining"
      ref={sectionRef}
      className="scroll-mt-24 px-4 py-20 md:px-12 md:py-28"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2 md:gap-16">
        {/* left: heading, mode toggle, categories */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-taupe">Dining</p>
          <h2 className="mt-3 text-3xl font-semibold md:text-5xl">Our Restaurant</h2>
          <p className="mt-4 max-w-md font-medium text-taupe">
            Fresh, flavourful dishes made to order. Browse the menu your way, and we will bring it
            to your room or table.
          </p>

          <div className="mt-6 inline-flex rounded-full border border-taupe/30 bg-white/60 p-1 text-sm font-semibold">
            <button
              onClick={() => switchMode("swipe")}
              className={`flex items-center gap-2 rounded-full px-4 py-2 transition ${
                mode === "swipe" ? "bg-espresso text-sand" : "text-taupe"
              }`}
            >
              <Layers size={16} /> Swipe view
            </button>
            <button
              onClick={() => switchMode("easy")}
              className={`flex items-center gap-2 rounded-full px-4 py-2 transition ${
                mode === "easy" ? "bg-espresso text-sand" : "text-taupe"
              }`}
            >
              <Zap size={16} /> Easy select
            </button>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {categories.map((c, i) => (
              <button
                key={c.name}
                onClick={() => pickCategory(i)}
                className={`rounded-full border px-5 py-2 text-sm font-semibold transition active:scale-95 ${
                  i === catIndex
                    ? "border-espresso bg-espresso text-sand"
                    : "border-taupe/40 text-taupe hover:border-espresso hover:text-espresso"
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          {mode === "swipe" && (
            <ul className="mt-10 hidden space-y-3 text-sm font-medium text-taupe md:block">
              <li className="flex items-center gap-3">
                <ChevronLeft size={16} className="text-tan" />
                <ChevronRight size={16} className="-ml-2 text-tan" />
                Swipe left or right to browse dishes
              </li>
              <li className="flex items-center gap-3">
                <ChevronUp size={16} className="text-tan" />
                Swipe up for ingredients and extras
              </li>
              <li className="flex items-center gap-3">
                <ShoppingBag size={16} className="text-tan" />
                Tap the bag to review and send your order
              </li>
            </ul>
          )}
        </motion.div>

        {/* right: swipe stage OR easy list */}
        <AnimatePresence mode="wait">
          {mode === "swipe" ? (
            <motion.div
              key="swipe"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="relative mx-auto h-[640px] w-full max-w-[380px] overflow-hidden rounded-[2.5rem] bg-[#f8f3ec] shadow-2xl ring-1 ring-black/5"
            >
              {/* blurred backdrop of the current dish */}
              <div className="absolute inset-x-0 top-0 h-[330px] overflow-hidden [mask-image:linear-gradient(to_bottom,black_55%,transparent)]">
                <AnimatePresence>
                  <motion.img
                    key={dish.id}
                    src={image}
                    alt=""
                    aria-hidden
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.75 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6 }}
                    className="absolute inset-0 h-full w-full scale-150 object-cover blur-2xl"
                  />
                </AnimatePresence>
              </div>

              {/* top bar */}
              <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between p-5">
                <span className="rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-espresso backdrop-blur">
                  {cat.name} · {dishIndex + 1}/{cat.dishes.length}
                </span>
                <button
                  aria-label="Open my order"
                  onClick={() => setOpen(true)}
                  className="relative grid h-11 w-11 place-items-center rounded-full bg-tan text-white shadow-lg transition active:scale-90"
                >
                  <ShoppingBag size={20} />
                  {count > 0 && (
                    <motion.span
                      key={count}
                      initial={{ scale: 0.4 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 500, damping: 12 }}
                      className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-espresso text-[11px] font-semibold"
                    >
                      {count}
                    </motion.span>
                  )}
                </button>
              </div>

              {/* arrows for mouse users */}
              <button
                aria-label="Previous dish"
                onClick={() => go(-1)}
                className="absolute left-3 top-[165px] z-10 grid h-9 w-9 place-items-center rounded-full bg-white/70 text-espresso backdrop-blur transition active:scale-90"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                aria-label="Next dish"
                onClick={() => go(1)}
                className="absolute right-3 top-[165px] z-10 grid h-9 w-9 place-items-center rounded-full bg-white/70 text-espresso backdrop-blur transition active:scale-90"
              >
                <ChevronRight size={18} />
              </button>

              {/* the dish (swipe left / right) */}
              <div className="absolute inset-x-0 top-[70px] flex justify-center">
                <AnimatePresence mode="wait" custom={dir} initial={false}>
                  <motion.div
                    key={dish.id}
                    custom={dir}
                    variants={slide}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.28, ease: "easeOut" }}
                    drag="x"
                    dragSnapToOrigin
                    dragElastic={0.4}
                    onDragEnd={(_, info) => {
                      if (info.offset.x < -70 || info.velocity.x < -600) go(1);
                      else if (info.offset.x > 70 || info.velocity.x > 600) go(-1);
                    }}
                    className="flex w-full cursor-grab flex-col items-center px-8 text-center active:cursor-grabbing"
                  >
                    <motion.div
                      animate={{ y: [0, -8, 0] }}
                      transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                    >
                      <img
                        src={image}
                        alt={dish.name}
                        draggable={false}
                        className="h-56 w-56 rounded-full border-8 border-white/90 object-cover shadow-2xl"
                      />
                    </motion.div>
                    <h3 className="mt-6 text-2xl font-semibold text-espresso">{dish.name}</h3>
                    <p className="mt-1 text-lg font-semibold text-tan">{naira(dish.price)}</p>
                    <p className="mt-2 line-clamp-2 text-sm font-medium text-taupe">{dish.desc}</p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* add to cart */}
              <button
                onClick={addPlain}
                className="absolute inset-x-8 bottom-24 z-10 flex h-12 items-center justify-center gap-2 rounded-xl bg-espresso font-semibold text-sand transition active:scale-[0.98]"
              >
                {added ? (
                  <>
                    <Check size={18} /> Added to order
                  </>
                ) : (
                  "Add To Cart"
                )}
              </button>

              {/* swipe-up hint */}
              <motion.button
                onPanEnd={(_, info) => {
                  if (info.offset.y < -40) setSheet(true);
                }}
                onClick={() => setSheet(true)}
                style={{ touchAction: "none" }}
                className="absolute inset-x-0 bottom-0 z-10 flex h-20 flex-col items-center justify-end pb-5 text-xs font-medium text-taupe"
              >
                <motion.span animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 1.6 }}>
                  <ChevronUp size={18} />
                </motion.span>
                Swipe up for ingredients
              </motion.button>

              {/* ingredients + extras sheet */}
              <AnimatePresence>
                {sheet && (
                  <>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onClick={() => setSheet(false)}
                      className="absolute inset-0 z-20 bg-black/25"
                    />
                    <motion.div
                      initial={{ y: "100%" }}
                      animate={{ y: 0 }}
                      exit={{ y: "100%" }}
                      transition={{ type: "spring", stiffness: 160, damping: 24 }}
                      className="absolute inset-x-0 bottom-0 top-[30%] z-30 flex flex-col rounded-t-[2rem] bg-white shadow-[0_-20px_40px_rgba(0,0,0,0.15)]"
                    >
                      <div className="flex items-center justify-between px-6 pt-5">
                        <h4 className="text-lg font-semibold text-espresso">{dish.name}</h4>
                        <button
                          aria-label="Close"
                          onClick={() => setSheet(false)}
                          className="grid h-8 w-8 place-items-center rounded-full bg-sand text-espresso active:scale-90"
                        >
                          <X size={16} />
                        </button>
                      </div>

                      <div className="flex-1 overflow-y-auto px-6 pb-4">
                        <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-taupe">
                          What is in it
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {dish.ingredients.map((x) => (
                            <span
                              key={x}
                              className="rounded-full bg-sand px-3 py-1.5 text-sm font-medium text-espresso"
                            >
                              {x}
                            </span>
                          ))}
                        </div>

                        <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-taupe">
                          Make it yours
                        </p>
                        <div className="mt-3 space-y-2">
                          {cat.extras.map((e) => {
                            const on = picked.includes(e.id);
                            return (
                              <button
                                key={e.id}
                                onClick={() => toggleExtra(e.id)}
                                className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition active:scale-[0.99] ${
                                  on ? "border-tan bg-tan/10" : "border-taupe/30"
                                }`}
                              >
                                <span className="flex-1 text-espresso">{e.name}</span>
                                <span className="text-taupe">+{naira(e.price)}</span>
                                <span
                                  className={`grid h-5 w-5 place-items-center rounded-full border ${
                                    on ? "border-tan bg-tan text-white" : "border-taupe/40"
                                  }`}
                                >
                                  {on && <Check size={12} />}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="p-6 pt-2">
                        <button
                          onClick={confirmExtras}
                          className="h-12 w-full rounded-xl bg-espresso font-semibold text-sand transition active:scale-[0.98]"
                        >
                          Confirm · {naira(sheetTotal)}
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </motion.div>
          ) : (
            <motion.div
              key="easy"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="mx-auto w-full max-w-[460px] rounded-3xl bg-white/70 p-3 shadow-2xl ring-1 ring-black/5 md:p-4"
            >
              <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-widest text-taupe">
                {cat.name} · Easy select
              </p>
              <ul>
                {cat.dishes.map((d) => {
                  const q = qtyOf(d.id);
                  const img = `/menu/${d.id}.jpg`;
                  return (
                    <li
                      key={d.id}
                      className="flex items-center gap-3 border-b border-taupe/20 p-3 last:border-0"
                    >
                      <img
                        src={img}
                        alt={d.name}
                        className="h-14 w-14 shrink-0 rounded-full object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-espresso">{d.name}</p>
                        <p className="line-clamp-1 text-xs font-medium text-taupe">{d.desc}</p>
                        <p className="mt-0.5 text-sm font-semibold text-tan">{naira(d.price)}</p>
                      </div>
                      {q === 0 ? (
                        <button
                          onClick={() => add({ id: d.id, name: d.name, price: d.price, image: img })}
                          className="rounded-full bg-espresso px-4 py-2 text-sm font-semibold text-sand transition active:scale-95"
                        >
                          Add
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            aria-label="Remove one"
                            onClick={() => remove(d.id)}
                            className="grid h-8 w-8 place-items-center rounded-full border border-espresso/40 text-espresso active:scale-90"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="w-5 text-center font-semibold">{q}</span>
                          <button
                            aria-label="Add one"
                            onClick={() => add({ id: d.id, name: d.name, price: d.price, image: img })}
                            className="grid h-8 w-8 place-items-center rounded-full bg-espresso text-sand active:scale-90"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
              <button
                disabled={count === 0}
                onClick={() => setOpen(true)}
                className="mt-3 w-full rounded-xl bg-tan py-3 font-semibold text-white transition active:scale-[0.98] disabled:opacity-40"
              >
                {count === 0 ? "Add something to order" : `View my order (${count})`}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* tiny pop-up hint */}
      <AnimatePresence>
        {toast && mode === "swipe" && (
          <div className="pointer-events-none fixed inset-x-0 bottom-24 z-40 flex justify-center px-4">
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30 }}
              transition={{ type: "spring", stiffness: 200, damping: 18 }}
              className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl bg-espresso/95 px-4 py-3 text-sand shadow-2xl backdrop-blur-xl"
            >
              <Zap size={18} className="shrink-0 text-tan" />
              <p className="flex-1 text-sm font-medium">In a hurry? Pick your food the easy way.</p>
              <button
                onClick={() => switchMode("easy")}
                className="rounded-full bg-tan px-3 py-1.5 text-xs font-semibold text-white active:scale-95"
              >
                Easy select
              </button>
              <button aria-label="Dismiss" onClick={() => setToast(false)} className="text-sand/70">
                <X size={16} />
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
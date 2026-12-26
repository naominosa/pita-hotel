"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/store/cart";
import { HOTEL_WHATSAPP, naira } from "@/lib/config";

const modes = ["Deliver to my room", "Restaurant table", "Takeaway"];
const field =
  "w-full border-b border-white/30 bg-transparent px-1 py-3 text-white placeholder-white/60 outline-none transition focus:border-tan";

export default function CartDrawer() {
  const { items, open, setOpen, add, remove, clear } = useCart();
  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState(modes[0]);
  const [room, setRoom] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  const list = mounted ? items : [];
  const count = list.reduce((a, b) => a + b.qty, 0);
  const total = list.reduce((a, b) => a + b.qty * b.price, 0);

  const valid =
    list.length > 0 &&
    name.trim().length >= 2 &&
    phone.trim().length >= 7 &&
    (mode !== "Deliver to my room" || room.trim().length > 0);

  const message = [
    "Hello Pita Hotel, I would like to place a food order:",
    "",
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Service: ${mode}`,
    mode === "Deliver to my room" ? `Room: ${room}` : "",
    "",
    "Items:",
    ...list.map((i) => `${i.qty} x ${i.name} - ${naira(i.qty * i.price)}`),
    "",
    `Total: ${naira(total)}`,
    notes ? `Notes: ${notes}` : "",
  ]
    .filter((l, idx, arr) => !(l === "" && arr[idx - 1] === ""))
    .join("\n");

  const href = valid
    ? `https://wa.me/${HOTEL_WHATSAPP}?text=${encodeURIComponent(message)}`
    : "#";

  return (
    <>
      {count > 0 && (
        <motion.button
          key={count}
          initial={{ scale: 0.7 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 12 }}
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-tan px-5 py-3 font-medium text-white shadow-xl active:scale-95"
        >
          <ShoppingBag size={18} />
          {count} · {naira(total)}
        </motion.button>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[55] flex items-end justify-center bg-black/60 backdrop-blur-sm md:items-stretch md:justify-end"
          >
            <motion.div
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 60 }}
              transition={{ type: "spring", stiffness: 140, damping: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[92svh] w-full overflow-y-auto rounded-t-3xl border border-white/25 bg-[image:linear-gradient(rgba(25,18,13,0.7),rgba(25,18,13,0.7)),url('/hero-3.jpg')] bg-cover bg-center p-6 text-white shadow-2xl md:max-h-none md:max-w-md md:rounded-none md:rounded-l-3xl md:p-8"
            >
              <button
                aria-label="Close"
                onClick={() => setOpen(false)}
                className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-white/30 transition hover:bg-white/15 active:scale-90"
              >
                <X size={18} />
              </button>

              <h3 className="text-xl font-medium">Your order</h3>

              {list.length === 0 && (
                <p className="mt-6 text-white/70">Your order is empty. Add something from the menu.</p>
              )}

              <ul className="mt-5 space-y-3">
                {list.map((i) => (
                  <li
                    key={i.id}
                    className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur-xl"
                  >
                    <div className="flex-1">
                        <div className="flex items-center gap-3">
  {i.image && <img src={i.image} alt="" className="h-12 w-12 rounded-xl object-cover" />}
  <p className="text-sm font-medium">{i.name}</p>
</div>
                      <p className="text-xs text-white/70">{naira(i.price)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        aria-label="Remove one"
                        onClick={() => remove(i.id)}
                        className="grid h-8 w-8 place-items-center rounded-full border border-white/40 active:scale-90"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-4 text-center text-sm">{i.qty}</span>
                      <button
                        aria-label="Add one"
                        onClick={() => add({ id: i.id, name: i.name, price: i.price })}
                        className="grid h-8 w-8 place-items-center rounded-full border border-white/40 active:scale-90"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              {list.length > 0 && (
                <>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {modes.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMode(m)}
                        className={`rounded-full border px-4 py-2 text-sm transition active:scale-95 ${
                          mode === m ? "border-tan bg-tan text-white" : "border-white/30 hover:bg-white/10"
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>

                  <div className="mt-4 grid gap-3">
                    {mode === "Deliver to my room" && (
                      <input
                        value={room}
                        onChange={(e) => setRoom(e.target.value)}
                        placeholder="Room number"
                        className={field}
                      />
                    )}
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className={field}
                    />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Phone / WhatsApp"
                      className={field}
                    />
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Allergies or special requests (optional)"
                      className={field}
                    />
                  </div>

                  <div className="mt-6 flex items-center justify-between text-lg font-medium">
                    <span>Total</span>
                    <span className="text-tan">{naira(total)}</span>
                  </div>

                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-disabled={!valid}
                    className={`mt-4 block rounded-xl bg-tan py-3 text-center font-medium text-white transition hover:brightness-110 active:scale-[0.98] ${
                      valid ? "" : "pointer-events-none opacity-40"
                    }`}
                  >
                    Send order on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={clear}
                    className="mt-3 w-full rounded-xl border border-white/40 py-3 transition hover:bg-white/10 active:scale-95"
                  >
                    Clear order
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
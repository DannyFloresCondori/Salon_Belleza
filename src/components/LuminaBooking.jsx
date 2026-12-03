"use client"; // Next.js App Router: componente de cliente (usa estado)

import { useState } from "react";
import {
  Scissors, Sparkles, Eye, Clock, Star, ChevronLeft, Check, User, Phone,
  CalendarDays, Sun, Sunset, Users, MessageCircle, Flower2,
} from "lucide-react";

/* ───────────── Tokens de diseño ───────────── */
const C = {
  cream: "#F3ECE0", bone: "#FBF8F2", ink: "#2B2927", gold: "#B08D57",
  blush: "#EBD3CC", blushDeep: "#C48F87", line: "#E6DDCE", muted: "#7B756B",
};
const SERIF = { fontFamily: "'Cormorant Garamond', Georgia, serif" };

/* ───────────── Datos de prueba (en Next.js: mover a /lib/data.js o API) ───────────── */
const CATEGORIES = [
  { id: "cabello", label: "Cabello", Icon: Scissors },
  { id: "unas", label: "Uñas", Icon: Sparkles },
  { id: "cejas", label: "Cejas y pestañas", Icon: Eye },
];
const SERVICES = [
  { id: "s1", cat: "cabello", name: "Corte y Brushing", mins: 45, price: 25, desc: "Corte personalizado con secado y acabado." },
  { id: "s2", cat: "cabello", name: "Peinado de Gala / Ondas", mins: 60, price: 40, desc: "Ondas suaves o recogido para tu evento." },
  { id: "s3", cat: "cabello", name: "Balayage / Coloración", mins: 120, price: 95, desc: "Color luminoso con técnica a mano alzada." },
  { id: "s4", cat: "unas", name: "Manicura Semipermanente", mins: 45, price: 20, desc: "Esmalte de larga duración con brillo espejo." },
  { id: "s5", cat: "unas", name: "Uñas Acrílicas / Soft Gel", mins: 75, price: 35, desc: "Extensiones con forma y largo a tu medida." },
  { id: "s6", cat: "unas", name: "Pedicura Spa", mins: 50, price: 28, desc: "Exfoliación, masaje e hidratación de pies." },
  { id: "s7", cat: "cejas", name: "Laminado de Cejas", mins: 40, price: 22, desc: "Cejas definidas, pobladas y peinadas." },
  { id: "s8", cat: "cejas", name: "Lifting de Pestañas", mins: 60, price: 30, desc: "Curvatura y levantamiento natural." },
];
const SPECIALISTS = [
  { id: "any", name: "Cualquier especialista disponible", role: "Te asignamos a quien tenga el mejor horario", rating: null },
  { id: "p1", name: "Valentina Rojas", role: "Estilista senior", rating: 4.9, reviews: 212 },
  { id: "p2", name: "Camila Ortiz", role: "Nail Artist", rating: 4.8, reviews: 168 },
  { id: "p3", name: "Sofía Mendoza", role: "Brow & Lash Designer", rating: 4.9, reviews: 143 },
];
const MORNING = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00"];
const AFTERNOON = ["14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00"];
const STEPS = ["Servicios", "Especialista", "Fecha y hora", "Tus datos"];

/* ───────────── Utilidades ───────────── */
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const fmtMins = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}` : `${m} min`);
const addMins = (t, m) => {
  const [h, mm] = t.split(":").map(Number);
  const T = h * 60 + mm + m;
  return `${String(Math.floor(T / 60)).padStart(2, "0")}:${String(T % 60).padStart(2, "0")}`;
};
const makeBookableDays = () => {
  const out = [], d = new Date();
  d.setHours(0, 0, 0, 0);
  while (out.length < 10) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0) out.push(new Date(d));
  }
  return out;
};
// Ocupación simulada y determinista (en producción vendría de la API)
const isBusy = (dayIdx, time, specIdx) =>
  ([...time].reduce((a, c) => a + c.charCodeAt(0), 0) + dayIdx * 7 + specIdx * 3) % 5 === 0;
const makeCode = () => "LUM-" + Math.random().toString(36).slice(2, 6).toUpperCase() + "-" + Math.floor(100 + Math.random() * 900);
const initials = (n) => n.split(" ").map((w) => w[0]).slice(0, 2).join("");

/* ───────────── Componente principal ───────────── */
export default function LuminaBooking() {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [cat, setCat] = useState("cabello");
  const [selected, setSelected] = useState([]);
  const [specId, setSpecId] = useState(null);
  const [dayIdx, setDayIdx] = useState(0);
  const [days, setDays] = useState([]);
  const [time, setTime] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", notes: "" });
  const [tried, setTried] = useState(false);
  const [code, setCode] = useState(null);

  const chosen = SERVICES.filter((s) => selected.includes(s.id));
  const total = chosen.reduce((a, s) => a + s.price, 0);
  const totalMins = chosen.reduce((a, s) => a + s.mins, 0);
  const spec = SPECIALISTS.find((s) => s.id === specId);
  const specIdx = Math.max(0, SPECIALISTS.findIndex((s) => s.id === specId));
  const dateLabel = days[dayIdx]
    ? cap(days[dayIdx].toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" }))
    : "";

  const errors = {
    name: form.name.trim().length < 2 ? "Escribe tu nombre completo." : "",
    phone: form.phone.replace(/\D/g, "").length < 7 ? "Ingresa un número válido (mínimo 7 dígitos)." : "",
  };
  const hints = [
    selected.length ? "" : "Elige al menos un servicio para continuar.",
    specId ? "" : "Elige una especialista o la opción “Cualquiera”.",
    time ? "" : "Selecciona un horario disponible.",
    "",
  ];
  const blocked = !!hints[step];

  const go = (n) => {
    setDir(n > step ? 1 : -1);
    setStep(n);
    if (n === 2 && days.length === 0) setDays(makeBookableDays());
  };
  const next = () => {
    if (blocked) return;
    if (step < 3) return go(step + 1);
    setTried(true);
    if (errors.name || errors.phone) return;
    setCode(makeCode());
  };
  const toggle = (id) => setSelected((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const reset = () => {
    setStep(0); setDir(1); setCat("cabello"); setSelected([]); setSpecId(null);
    setDayIdx(0); setTime(null); setForm({ name: "", phone: "", notes: "" }); setTried(false); setCode(null);
  };

  return (
    <div className="min-h-screen w-full flex justify-center sm:py-6" style={{ background: C.cream, color: C.ink }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&display=swap');
        @keyframes lumIn{from{opacity:0;transform:translateX(var(--dx,18px))}to{opacity:1;transform:none}}
        @keyframes lumPop{from{opacity:0;transform:scale(.92) translateY(10px)}to{opacity:1;transform:none}}
        .lum-in{animation:lumIn .35s ease both}.lum-pop{animation:lumPop .5s cubic-bezier(.2,.8,.2,1) both}
        .lum-noscroll::-webkit-scrollbar{display:none}.lum-noscroll{scrollbar-width:none}
        @media (prefers-reduced-motion:reduce){.lum-in,.lum-pop{animation:none}}
      `}</style>

      <div className="relative w-full max-w-md flex flex-col min-h-screen sm:min-h-[820px] sm:rounded-[2rem] overflow-hidden"
        style={{ background: C.bone, boxShadow: "0 20px 60px rgba(60,45,25,.12)" }}>

        {code ? (
          <Ticket {...{ code, chosen, total, totalMins, spec, dateLabel, time, form, reset }} />
        ) : (
          <>
            {/* Encabezado + progreso */}
            <header className="px-5 pt-6 pb-4">
              <div className="flex items-center justify-between h-9">
                {step > 0 ? (
                  <button onClick={() => go(step - 1)} aria-label="Volver"
                    className="w-9 h-9 rounded-full flex items-center justify-center border transition-colors hover:bg-white"
                    style={{ borderColor: C.line }}>
                    <ChevronLeft size={18} />
                  </button>
                ) : <span className="w-9" />}
                <div className="flex items-center gap-1.5" style={{ ...SERIF, fontSize: 26, fontWeight: 600 }}>
                  <Flower2 size={18} style={{ color: C.gold }} /> Lumina Studio
                </div>
                <span className="w-9" />
              </div>
              <div className="mt-5 flex gap-1.5" role="progressbar" aria-valuenow={step + 1} aria-valuemax={4}>
                {STEPS.map((_, i) => (
                  <div key={i} className="h-1 flex-1 rounded-full overflow-hidden" style={{ background: C.line }}>
                    <div className="h-full rounded-full transition-all duration-500"
                      style={{ width: i <= step ? "100%" : "0%", background: C.gold }} />
                  </div>
                ))}
              </div>
              <p className="mt-3 text-sm" style={{ color: C.muted }}>Paso {step + 1} de 4: {STEPS[step]}</p>
            </header>

            {/* Contenido del paso */}
            <main key={step} className="lum-in flex-1 px-5 pb-6" style={{ "--dx": dir > 0 ? "18px" : "-18px" }}>
              {step === 0 && <StepServices {...{ cat, setCat, selected, toggle }} />}
              {step === 1 && <StepSpecialist {...{ specId, setSpecId: (id) => { setSpecId(id); setTime(null); } }} />}
              {step === 2 && <StepDateTime {...{ days, dayIdx, setDayIdx, time, setTime, specIdx }} />}
              {step === 3 && <StepDetails {...{ form, setForm, errors, tried, chosen, total, totalMins, spec, dateLabel, time }} />}
            </main>

            {/* Barra flotante inferior */}
            <footer className="sticky bottom-0 px-5 pt-3 pb-5 border-t backdrop-blur"
              style={{ background: "rgba(251,248,242,.94)", borderColor: C.line }}>
              {blocked && <p className="text-xs mb-2" style={{ color: C.blushDeep }} role="status">{hints[step]}</p>}
              <div className="flex items-center gap-4">
                <div className="min-w-0">
                  <div style={{ ...SERIF, fontSize: 28, lineHeight: 1 }}>${total}</div>
                  <div className="text-xs flex items-center gap-1 mt-1" style={{ color: C.muted }}>
                    <Clock size={12} /> {selected.length ? `${fmtMins(totalMins)} en total` : "Sin servicios"}
                  </div>
                </div>
                <button onClick={next} disabled={blocked}
                  className="flex-1 h-12 rounded-full text-sm font-medium transition-all active:scale-[.98] disabled:cursor-not-allowed"
                  style={{ background: blocked ? C.line : C.ink, color: blocked ? C.muted : C.bone }}>
                  {step === 3 ? "Confirmar cita" : "Continuar"}
                </button>
              </div>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}

/* ───────────── Paso 1: Servicios ───────────── */
function StepServices({ cat, setCat, selected, toggle }) {
  return (
    <div>
      <h1 style={{ ...SERIF, fontSize: 32, lineHeight: 1.1 }}>¿Qué te gustaría hacerte hoy?</h1>
      <p className="text-sm mt-2" style={{ color: C.muted }}>Puedes combinar varios servicios en una misma visita.</p>
      <div className="flex gap-2 mt-5 overflow-x-auto lum-noscroll -mx-5 px-5">
        {CATEGORIES.map(({ id, label, Icon }) => {
          const on = cat === id;
          return (
            <button key={id} onClick={() => setCat(id)}
              className="shrink-0 flex items-center gap-1.5 h-10 px-4 rounded-full text-sm border transition-all"
              style={{ background: on ? C.ink : "transparent", color: on ? C.bone : C.ink, borderColor: on ? C.ink : C.line }}>
              <Icon size={15} /> {label}
            </button>
          );
        })}
      </div>
      <ul className="mt-5 space-y-3">
        {SERVICES.filter((s) => s.cat === cat).map((s) => {
          const on = selected.includes(s.id);
          return (
            <li key={s.id}>
              <button onClick={() => toggle(s.id)} aria-pressed={on}
                className="w-full text-left flex items-center gap-3 p-4 rounded-2xl border transition-all active:scale-[.99]"
                style={{ background: on ? "#fff" : C.bone, borderColor: on ? C.gold : C.line, boxShadow: on ? "0 6px 20px rgba(176,141,87,.15)" : "none" }}>
                <div className="flex-1 min-w-0">
                  <div className="font-medium">{s.name}</div>
                  <div className="text-xs mt-1" style={{ color: C.muted }}>{s.desc}</div>
                  <div className="text-xs mt-2 flex items-center gap-1" style={{ color: C.muted }}><Clock size={12} /> {fmtMins(s.mins)}</div>
                </div>
                <div className="text-right shrink-0">
                  <div style={{ ...SERIF, fontSize: 24 }}>${s.price}</div>
                  <div className="mt-2 w-6 h-6 rounded-full ml-auto flex items-center justify-center border transition-all"
                    style={{ background: on ? C.gold : "transparent", borderColor: on ? C.gold : C.line, color: "#fff" }}>
                    {on && <Check size={14} strokeWidth={3} />}
                  </div>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ───────────── Paso 2: Especialista ───────────── */
function StepSpecialist({ specId, setSpecId }) {
  return (
    <div>
      <h1 style={{ ...SERIF, fontSize: 32, lineHeight: 1.1 }}>¿Con quién prefieres reservar?</h1>
      <p className="text-sm mt-2" style={{ color: C.muted }}>Elige a tu especialista o deja que te asignemos la mejor opción.</p>
      <ul className="mt-5 space-y-3">
        {SPECIALISTS.map((p) => {
          const on = specId === p.id;
          return (
            <li key={p.id}>
              <button onClick={() => setSpecId(p.id)} aria-pressed={on}
                className="w-full text-left flex items-center gap-4 p-4 rounded-2xl border transition-all active:scale-[.99]"
                style={{ background: on ? "#fff" : C.bone, borderColor: on ? C.gold : C.line, boxShadow: on ? "0 6px 20px rgba(176,141,87,.15)" : "none" }}>
                <div className="w-14 h-14 rounded-full flex items-center justify-center shrink-0"
                  style={{ background: p.id === "any" ? C.cream : C.blush, color: C.ink, ...SERIF, fontSize: 22 }}>
                  {p.id === "any" ? <Users size={22} /> : initials(p.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium leading-snug">{p.name}</div>
                  <div className="text-xs mt-1" style={{ color: C.muted }}>{p.role}</div>
                  {p.rating && (
                    <div className="text-xs mt-1.5 flex items-center gap-1">
                      <Star size={12} fill={C.gold} style={{ color: C.gold }} /> {p.rating}
                      <span style={{ color: C.muted }}>({p.reviews} reseñas)</span>
                    </div>
                  )}
                </div>
                <div className="w-6 h-6 rounded-full flex items-center justify-center border shrink-0 transition-all"
                  style={{ background: on ? C.gold : "transparent", borderColor: on ? C.gold : C.line, color: "#fff" }}>
                  {on && <Check size={14} strokeWidth={3} />}
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ───────────── Paso 3: Fecha y hora ───────────── */
function StepDateTime({ days, dayIdx, setDayIdx, time, setTime, specIdx }) {
  const Group = ({ title, Icon, slots }) => (
    <section className="mt-6">
      <h2 className="flex items-center gap-2 text-sm font-medium mb-3"><Icon size={16} style={{ color: C.gold }} /> {title}</h2>
      <div className="grid grid-cols-3 gap-2">
        {slots.map((t) => {
          const busy = isBusy(dayIdx, t, specIdx), on = time === t;
          return (
            <button key={t} disabled={busy} onClick={() => setTime(t)} aria-pressed={on}
              className="h-11 rounded-xl text-sm border transition-all active:scale-95 disabled:cursor-not-allowed"
              style={{
                background: on ? C.ink : busy ? "transparent" : "#fff",
                color: on ? C.bone : busy ? "#B9B1A4" : C.ink,
                borderColor: on ? C.ink : C.line,
                textDecoration: busy ? "line-through" : "none",
              }}>
              {t}
            </button>
          );
        })}
      </div>
    </section>
  );
  return (
    <div>
      <h1 style={{ ...SERIF, fontSize: 32, lineHeight: 1.1 }}>Elige tu día y hora</h1>
      <p className="text-sm mt-2" style={{ color: C.muted }}>Atendemos de lunes a sábado. Los horarios tachados ya están ocupados.</p>
      <div className="flex gap-2 mt-5 overflow-x-auto lum-noscroll -mx-5 px-5 pb-1">
        {days.map((d, i) => {
          const on = i === dayIdx;
          return (
            <button key={i} onClick={() => { setDayIdx(i); setTime(null); }} aria-pressed={on}
              className="shrink-0 w-16 py-3 rounded-2xl border flex flex-col items-center transition-all"
              style={{ background: on ? C.ink : "#fff", color: on ? C.bone : C.ink, borderColor: on ? C.ink : C.line }}>
              <span className="text-xs" style={{ opacity: .7 }}>{cap(d.toLocaleDateString("es-ES", { weekday: "short" }).replace(".", ""))}</span>
              <span style={{ ...SERIF, fontSize: 26, lineHeight: 1.1 }}>{d.getDate()}</span>
              <span className="text-xs" style={{ opacity: .7 }}>{d.toLocaleDateString("es-ES", { month: "short" }).replace(".", "")}</span>
            </button>
          );
        })}
      </div>
      <Group title="Mañana" Icon={Sun} slots={MORNING} />
      <Group title="Tarde" Icon={Sunset} slots={AFTERNOON} />
    </div>
  );
}

/* ───────────── Paso 4: Datos y resumen ───────────── */
function StepDetails({ form, setForm, errors, tried, chosen, total, totalMins, spec, dateLabel, time }) {
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const field = "w-full h-12 pl-11 pr-4 rounded-xl border bg-white text-sm outline-none transition-colors focus:border-stone-400";
  const Err = ({ k }) => (tried && errors[k] ? <p className="text-xs mt-1.5" style={{ color: "#B4554B" }}>{errors[k]}</p> : null);
  return (
    <div>
      <h1 style={{ ...SERIF, fontSize: 32, lineHeight: 1.1 }}>Casi listo, cuéntanos de ti</h1>
      <div className="mt-5 space-y-4">
        <label className="block">
          <span className="text-sm font-medium">Nombre completo</span>
          <div className="relative mt-1.5">
            <User size={16} className="absolute left-4 top-4" style={{ color: C.muted }} />
            <input value={form.name} onChange={set("name")} placeholder="Ej. María Fernanda Silva" autoComplete="name"
              className={field} style={{ borderColor: tried && errors.name ? "#D9958C" : C.line }} />
          </div>
          <Err k="name" />
        </label>
        <label className="block">
          <span className="text-sm font-medium">WhatsApp o teléfono</span>
          <div className="relative mt-1.5">
            <Phone size={16} className="absolute left-4 top-4" style={{ color: C.muted }} />
            <input value={form.phone} onChange={set("phone")} placeholder="+591 7XXXXXXX" inputMode="tel" autoComplete="tel"
              className={field} style={{ borderColor: tried && errors.phone ? "#D9958C" : C.line }} />
          </div>
          <Err k="phone" />
        </label>
        <label className="block">
          <span className="text-sm font-medium">Notas <span style={{ color: C.muted }} className="font-normal">(opcional)</span></span>
          <div className="relative mt-1.5">
            <MessageCircle size={16} className="absolute left-4 top-4" style={{ color: C.muted }} />
            <textarea value={form.notes} onChange={set("notes")} rows={3} placeholder="Ej. Alergia a ciertos esmaltes"
              className="w-full pl-11 pr-4 py-3 rounded-xl border bg-white text-sm outline-none resize-none focus:border-stone-400" style={{ borderColor: C.line }} />
          </div>
        </label>
      </div>

      <section className="mt-6 rounded-2xl p-5 border" style={{ background: "#fff", borderColor: C.line }}>
        <h2 style={{ ...SERIF, fontSize: 22 }}>Resumen de tu cita</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {chosen.map((s) => (
            <li key={s.id} className="flex justify-between gap-3">
              <span>{s.name} <span style={{ color: C.muted }}>({fmtMins(s.mins)})</span></span><span>${s.price}</span>
            </li>
          ))}
        </ul>
        <div className="my-4 border-t border-dashed" style={{ borderColor: C.line }} />
        <dl className="text-sm space-y-2">
          <Row k="Especialista" v={spec.id === "any" ? "Primera disponible" : spec.name} />
          <Row k="Fecha" v={dateLabel} />
          <Row k="Horario" v={`${time} a ${addMins(time, totalMins)}`} />
          <Row k="Total a pagar" v={`$${total}`} strong />
        </dl>
      </section>
    </div>
  );
}
const Row = ({ k, v, strong }) => (
  <div className="flex justify-between gap-4">
    <dt style={{ color: C.muted }}>{k}</dt>
    <dd className={`text-right ${strong ? "font-semibold" : ""}`}>{v}</dd>
  </div>
);

/* ───────────── Pantalla de éxito: ticket ───────────── */
function Ticket({ code, chosen, total, totalMins, spec, dateLabel, time, form, reset }) {
  return (
    <div className="flex-1 flex flex-col px-5 py-8" style={{ background: C.cream }}>
      <div className="text-center lum-pop">
        <div className="w-14 h-14 rounded-full mx-auto flex items-center justify-center" style={{ background: C.gold, color: "#fff" }}>
          <Check size={28} strokeWidth={3} />
        </div>
        <h1 className="mt-4" style={{ ...SERIF, fontSize: 34, lineHeight: 1.1 }}>¡Tu cita está reservada!</h1>
        <p className="text-sm mt-2" style={{ color: C.muted }}>
          Te escribiremos por WhatsApp al {form.phone} para confirmar, {form.name.trim().split(" ")[0]}.
        </p>
      </div>

      <div className="lum-pop mt-6 relative" style={{ animationDelay: ".12s" }}>
        <div className="rounded-3xl overflow-hidden" style={{ background: "#fff", boxShadow: "0 12px 40px rgba(60,45,25,.12)" }}>
          <div className="p-6 text-center" style={{ background: C.ink, color: C.bone }}>
            <div className="text-xs" style={{ opacity: .6 }}>Código de cita</div>
            <div className="mt-1 tracking-widest" style={{ ...SERIF, fontSize: 32, color: "#D9BE8E" }}>{code}</div>
          </div>
          <div className="relative border-t-2 border-dashed" style={{ borderColor: C.line }}>
            <span className="absolute -left-3 -top-3 w-6 h-6 rounded-full" style={{ background: C.cream }} />
            <span className="absolute -right-3 -top-3 w-6 h-6 rounded-full" style={{ background: C.cream }} />
          </div>
          <div className="p-6">
            <ul className="space-y-2 text-sm">
              {chosen.map((s) => (
                <li key={s.id} className="flex justify-between gap-3"><span>{s.name}</span><span>${s.price}</span></li>
              ))}
            </ul>
            <div className="my-4 border-t" style={{ borderColor: C.line }} />
            <dl className="text-sm space-y-2">
              <Row k="Fecha" v={dateLabel} />
              <Row k="Hora" v={`${time} a ${addMins(time, totalMins)}`} />
              <Row k="Duración" v={fmtMins(totalMins)} />
              <Row k="Especialista" v={spec.id === "any" ? "Primera disponible" : spec.name} />
              <Row k="Total" v={`$${total}`} strong />
            </dl>
            {form.notes.trim() && (
              <p className="mt-4 text-xs rounded-xl p-3" style={{ background: C.cream, color: C.muted }}>Nota: {form.notes}</p>
            )}
          </div>
        </div>
      </div>

      <button onClick={reset}
        className="mt-6 h-12 rounded-full text-sm font-medium border transition-all active:scale-[.98] hover:bg-white"
        style={{ borderColor: C.ink }}>
        <span className="inline-flex items-center gap-2"><CalendarDays size={16} /> Agendar otra cita</span>
      </button>
    </div>
  );
}

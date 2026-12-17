"use client";

import { useEffect, useLayoutEffect, useRef, useState, type TextareaHTMLAttributes } from "react";
import { EMPTY, FIELDS, LABELS, QUESTIONS, whatsappUrl, type Answers, type Field } from "@/lib/form-config";
import { tidy, unsupported } from "@/lib/text";
import { buildPdf } from "@/lib/build-pdf";

const KEY = "refleksi-guru-v1";
const START = "Isi semua bagian, lalu unduh sebagai PDF.";

/** Textarea yang tingginya mengikuti isi. */
function AutoTextarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const fit = () => {
      const el = ref.current;
      if (!el) return;
      const top = window.scrollY;
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight + 3}px`;
      window.scrollTo(0, top);
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [props.value]);
  return <textarea ref={ref} {...props} />;
}

export default function ReflectionForm() {
  const [values, setValues] = useState<Answers>(EMPTY);
  const [backup, setBackup] = useState<Answers | null>(null);
  const [invalid, setInvalid] = useState<Field[]>([]);
  const [message, setMessage] = useState({ text: START, bad: false });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  // Draf tersimpan di browser guru.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
      const draft = { ...EMPTY };
      FIELDS.forEach((f) => {
        if (typeof saved?.[f] === "string") draft[f] = saved[f];
      });
      setValues((now) => (FIELDS.some((f) => now[f]) ? now : draft));
    } catch {}
  }, []);

  const save = (next: Answers) => {
    setValues(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  };

  const fail = (text: string, fields: Field[] = []) => {
    setMessage({ text, bad: true });
    setInvalid(fields);
    if (fields[0]) document.getElementById(fields[0])?.focus();
  };

  const bind = (f: Field) => ({
    id: f,
    value: values[f],
    "aria-invalid": invalid.includes(f),
    onChange: (e: { target: { value: string } }) => {
      save({ ...values, [f]: e.target.value });
      setBackup(null);
      setDone(false);
      setInvalid((list) => list.filter((x) => x !== f));
      if (message.text !== START) setMessage({ text: START, bad: false });
    },
  });

  async function download() {
    const v = Object.fromEntries(FIELDS.map((f) => [f, tidy(values[f])])) as Answers;
    v.guru = v.guru.replace(/\s+/g, " ");

    const empty = FIELDS.filter((f) => !v[f]);
    if (empty.length) return fail(`Masih kosong: ${empty.map((f) => LABELS[f]).join(", ")}.`, empty);

    const odd = FIELDS.find((f) => unsupported(v[f]).length);
    if (odd) {
      const chars = unsupported(v[odd]).slice(0, 6).join(" ");
      return fail(`${LABELS[odd]} memuat karakter yang tidak bisa dicetak di PDF: ${chars}. Hapus atau ganti dulu.`, [odd]);
    }

    setBusy(true);
    try {
      const blob = await buildPdf(v);
      if (!blob) return fail("Jawaban terlalu panjang untuk satu lembar. Ringkas sedikit, lalu unduh lagi.");
      const name = `Form Refleksi - ${v.guru.replace(/[^\p{L}\p{N} ._-]/gu, "").trim()}.pdf`;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
      setInvalid([]);
      setDone(true);
      setMessage({ text: `PDF sudah diunduh: ${name}. Sekarang kirim file itu lewat WhatsApp.`, bad: false });
    } catch (e) {
      console.error(e);
      fail("PDF gagal dibuat. Periksa koneksi internet, lalu coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  function clearOrUndo() {
    setDone(false);
    if (backup) {
      save(backup);
      setBackup(null);
      setMessage({ text: "Isian dikembalikan.", bad: false });
    } else if (FIELDS.some((f) => values[f])) {
      setBackup(values);
      save(EMPTY);
      setInvalid([]);
      setMessage({ text: "Form dikosongkan.", bad: false });
    }
  }

  const { q1, q2, q3 } = QUESTIONS;
  return (
    <form className="card" noValidate autoComplete="off" onSubmit={(e) => e.preventDefault()}>
      <div>
        <label htmlFor="guru">Nama guru</label>
        <input type="text" maxLength={80} {...bind("guru")} />
      </div>

      <section>
        <h2 id="h1">{q1.title}</h2>
        <p id="p1">{q1.text}</p>
        <AutoTextarea aria-labelledby="h1" aria-describedby="p1" {...bind("tanggapan")} />
      </section>

      <section>
        <h2>{q2.title}</h2>
        <p id="p2">{q2.text}</p>
        <div className="two">
          <div>
            <label htmlFor="strength">Strength</label>
            <AutoTextarea aria-describedby="p2" {...bind("strength")} />
          </div>
          <div>
            <label htmlFor="improve">Area for Improvement</label>
            <AutoTextarea aria-describedby="p2" {...bind("improve")} />
          </div>
        </div>
      </section>

      <section>
        <h2 id="h3">{q3.title}</h2>
        <p id="p3">{q3.text}</p>
        <AutoTextarea aria-labelledby="h3" aria-describedby="p3" {...bind("upgrade")} />
      </section>

      <div className="act">
        <p id="msg" role="status" className={message.bad ? "bad" : undefined}>
          {message.text}
        </p>
        <button id="get" type="button" onClick={download} disabled={busy}>
          {busy ? "Membuat PDF…" : "Unduh PDF"}
        </button>
        <button id="clear" type="button" onClick={clearOrUndo}>
          {backup ? "Urungkan" : "Kosongkan"}
        </button>
        {done && (
          <div className="send">
            <a className="wa" href={whatsappUrl(values.guru)} target="_blank" rel="noopener noreferrer">
              Kirim lewat WhatsApp
            </a>
            <p>Di chat WhatsApp, lampirkan dulu file PDF yang tadi diunduh, lalu kirim.</p>
          </div>
        )}
      </div>
    </form>
  );
}

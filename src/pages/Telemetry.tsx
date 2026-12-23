import { useState } from "react";
import { Page, ProjectHead, Block, Note } from "../components";

// The same checks, in the same order, as pipeline/stream_job.py. The first failure sets the reason.
const ABSOLUTE_ZERO_C = -273.15;
type Rec = Record<string, unknown>;
interface Outcome { text: string; reason: string | null; row?: Rec; failedAt: number }

const blank = (v: unknown) => v === undefined || v === null || (typeof v === "string" && v.trim() === "");

const CHECKS: { reason: string; cause: string; fails: (d: Rec | null) => boolean }[] = [
  { reason: "unparseable_json", cause: "not JSON, or none of the required fields", fails: (d) => !d || (d.event_id == null && d.device_id == null && d.timestamp == null) },
  { reason: "missing_event_id", cause: "event id missing or blank", fails: (d) => blank(d!.event_id) },
  { reason: "missing_device_id", cause: "device id missing or blank", fails: (d) => blank(d!.device_id) },
  { reason: "bad_timestamp", cause: "timestamp won't parse", fails: (d) => typeof d!.timestamp !== "string" || Number.isNaN(Date.parse(d!.timestamp as string)) },
  { reason: "impossible_temperature", cause: "below −273.15 °C", fails: (d) => typeof d!.temperature === "number" && (d!.temperature as number) < ABSOLUTE_ZERO_C },
];

function validate(text: string): Outcome {
  let d: Rec | null = null;
  try {
    const p = JSON.parse(text);
    d = p && typeof p === "object" && !Array.isArray(p) ? p : null;
  } catch { d = null; }
  for (let i = 0; i < CHECKS.length; i++) if (CHECKS[i].fails(d)) return { text, reason: CHECKS[i].reason, failedAt: i };
  const ts = new Date(Date.parse(d!.timestamp as string));
  return {
    text, reason: null, failedAt: CHECKS.length,
    row: { event_id: d!.event_id, device_id: d!.device_id, status: blank(d!.status) ? "UNKNOWN" : d!.status, temperature: d!.temperature ?? null, event_date: ts.toISOString().slice(0, 10) },
  };
}

const now = () => new Date().toISOString().replace(/\.\d+Z$/, "+00:00");
let seq = 0;
const id = () => `evt-${(++seq).toString().padStart(5, "0")}`;
const dev = () => `device-${String(1 + Math.floor(Math.random() * 10)).padStart(3, "0")}`;

const PRESETS: { label: string; make: () => string }[] = [
  { label: "Valid", make: () => JSON.stringify({ event_id: id(), timestamp: now(), device_id: dev(), status: "OK", temperature: 21.4 }) },
  { label: "Blank status", make: () => JSON.stringify({ event_id: id(), timestamp: now(), device_id: dev(), status: "", temperature: 35.0 }) },
  { label: "No device", make: () => JSON.stringify({ event_id: id(), timestamp: now(), status: "WARN", temperature: 40.2 }) },
  { label: "Bad time", make: () => JSON.stringify({ event_id: id(), timestamp: "yesterday", device_id: dev(), status: "OK", temperature: 20 }) },
  { label: "−291.7 °C", make: () => JSON.stringify({ event_id: id(), timestamp: now(), device_id: dev(), status: "FAULT", temperature: -291.7 }) },
  { label: "Not JSON", make: () => "device-004 temp=22.1 OK" },
];

// Roughly the producer's mix: 2% not JSON, 10% of the rest drop a field, temperatures drawn from -300 to 120 C.
function randomMessage(): string {
  if (Math.random() < 0.02) return "garbled frame";
  const rec: Rec = { event_id: id(), timestamp: now(), device_id: dev(), status: ["OK", "WARN", "FAULT"][Math.floor(Math.random() * 3)], temperature: +(-300 + Math.random() * 420).toFixed(1) };
  if (Math.random() < 0.1) delete rec[["event_id", "device_id", "timestamp", "status"][Math.floor(Math.random() * 4)]];
  return JSON.stringify(rec);
}

export default function Telemetry() {
  const [text, setText] = useState(PRESETS[0].make());
  const [out, setOut] = useState<Outcome[]>([]);
  const last = out[0] ?? null;
  const send = (t: string) => setOut((p) => [validate(t), ...p].slice(0, 400));
  const burst = () => {
    const b: Outcome[] = [];
    for (let i = 0; i < 200; i++) b.push(validate(randomMessage()));
    setOut((p) => [...b.reverse(), ...p].slice(0, 400));
  };
  const clean = out.filter((o) => !o.reason);
  const dlq = out.filter((o) => o.reason);
  const reasons = dlq.reduce<Record<string, number>>((a, o) => ({ ...a, [o.reason!]: (a[o.reason!] ?? 0) + 1 }), {});
  return (
    <Page>
      <ProjectHead
        title="Telemetry pipeline"
        line="A streaming ETL job I wrote: device telemetry from Kafka, validated in PySpark Structured Streaming, written as Parquet by date and device. Records that fail go to a dead letter queue with the reason attached instead of disappearing."
        facts={[["Stack", "Kafka, PySpark, Parquet"], ["Tests", "16 pytest cases in CI"], ["Throughput", "Not measured yet"]]}
        links={[{ href: "https://github.com/Dattam327/telemetry-pipeline", label: "Repository" }]}
      />
      <div className="wrap">
        <div className="flow">
          <div>
            <h3>Incoming message</h3>
            <div className="presets">{PRESETS.map((p) => <button key={p.label} className="tg" onClick={() => setText(p.make())}>{p.label}</button>)}</div>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} spellCheck={false} aria-label="Message to send" />
            <div className="actions" style={{ marginTop: 12 }}>
              <button className="solid" style={{ border: 0, cursor: "pointer" }} onClick={() => send(text)}>Send</button>
              <button className="tg" onClick={burst}>Send 200 random</button>
              <span style={{ width: 16 }} />
              <button className="tg" onClick={() => setOut([])}>Clear</button>
            </div>
          </div>
          <div>
            <h3>Validation, in order</h3>
            <ul className="checklist">
              {CHECKS.map((c, i) => {
                const st = !last ? "" : i < last.failedAt ? "pass" : i === last.failedAt ? "fail" : "";
                return (
                  <li key={c.reason} className={st}>
                    <span className="m">{st === "pass" ? "✓" : st === "fail" ? "✕" : "·"}</span>
                    <span><code>{c.reason}</code><br /><span className="mute" style={{ fontSize: "0.85rem" }}>{c.cause}</span> <span className="num mute">{reasons[c.reason] ? `· ${reasons[c.reason]}` : ""}</span></span>
                  </li>
                );
              })}
            </ul>
            {last && <div className={`verdict ${last.reason ? "no" : "ok"}`}>{last.reason ? `Rejected: ${last.reason}` : "Accepted"}</div>}
          </div>
          <div className="outs">
            <div>
              <h3>Clean Parquet</h3>
              <div className="count">{clean.length}</div>
              <ol>{clean.slice(0, 40).map((o, i) => <li key={i}>{JSON.stringify(o.row)}</li>)}</ol>
            </div>
            <div className="bad">
              <h3>Dead letter queue</h3>
              <div className="count">{dlq.length}</div>
              <ol>{dlq.slice(0, 40).map((o, i) => <li key={i}>{o.reason}: {o.text.slice(0, 80)}</li>)}</ol>
            </div>
          </div>
        </div>
        <Note>
          A browser copy of the checks in <code>pipeline/stream_job.py</code>, run in the same order. No Kafka or Spark runs here. Reject rate this session:{" "}
          {out.length ? ((dlq.length / out.length) * 100).toFixed(1) : "0.0"}% of {out.length}; the repository's producer is set up so about 17% of messages fail.
        </Note>
      </div>

      <Block title="How it holds up">
        <ul className="plain">
          <li>Nothing is dropped silently. Every reject carries a <code>reject_reason</code> column you can count directly.</li>
          <li>Both outputs write Parquet on a 30 second trigger with checkpointing, so a restarted job resumes from its last committed Kafka offsets. A test covers the restart for no loss and no repeats.</li>
          <li>If either streaming query dies, the job stops the other instead of running half a pipeline.</li>
          <li>Clean data lands as <code>event_date=YYYY-MM-DD/device_id=device-NNN/</code>.</li>
          <li>16 pytest cases cover each reject path, blank strings, which check wins, restarts and duplicates, and run in GitHub Actions on every push.</li>
        </ul>
        <Note>What I haven't done yet: measure throughput.</Note>
      </Block>
    </Page>
  );
}

import { useState } from "react";
import { ArrowRight, BookOpen, ExternalLink, Globe2, Network, Search } from "lucide-react";
import { shape } from "../editor/model";
import { Stage } from "../scene/stage";
import { radial } from "../scene/layout";
import {
  fold,
  format,
  lookup,
  metrics,
  neighbors,
  planets,
  provenance,
  sources,
  units,
  type Metric,
} from "./catalog";

export function KnowledgeView({ lite }: { lite: boolean }) {
  const [catalog, setCatalog] = useState<keyof typeof sources>("planets");
  const [planet, setPlanet] = useState("earth");
  const [unit, setUnit] = useState("N");
  const [metric, setMetric] = useState<Metric>("radius");
  const [q, setQ] = useState("");
  const [answer, setAnswer] = useState("");
  const selected = units.find((u) => u.id === unit)!;
  const current = planets.find((p) => p.id === planet)!;
  const solar = catalog === "planets";
  const related = neighbors(unit);
  const max = Math.max(...planets.map((p) => p[metric]));
  const nodeSize = (n: number) => 0.18 + 0.38 * Math.sqrt(n / max);
  const nodes = solar
    ? planets.map((p, i) => shape(p.id, p.name, "sphere", p.color, radial(i, 8), nodeSize(p[metric])))
    : [
        shape(unit, selected.name + " · " + unit, "icosahedron", "#5de7ff", [0, 0, 0], 0.66),
        ...related.map((u, i) =>
          shape(
            u.id,
            u.name + " · " + u.id,
            "sphere",
            selected.links.includes(u.id) ? "#ffbf6a" : "#aa9bff",
            radial(i, related.length),
            0.31,
          ),
        ),
      ];
  const source = sources[catalog];
  function choose(id: string) {
    setAnswer("");
    if (solar) setPlanet(id);
    else setUnit(id);
  }
  function ask(question: string) {
    setQ(question);
    const result = lookup(question);
    if (!result) {
      setAnswer("Chưa có kết quả. Thử tên một hành tinh hoặc ký hiệu SI, ví dụ Hz.");
      return;
    }
    setCatalog(result.catalog);
    setAnswer(result.answer);
    if (result.catalog === "planets") {
      setPlanet(result.id);
      setMetric(result.metric);
    } else setUnit(result.id);
  }
  const query = q.trim() && !answer ? fold(q) : "";
  const matches = [...planets, ...units]
    .filter((x) => [x.name, x.id, "unit" in x ? x.unit : ""].some((s) => fold(s).includes(query)))
    .slice(0, 6);
  return (
    <Stage
      type={catalog}
      title={solar ? "Các hành tinh" : "Đơn vị SI"}
      lite={lite}
      caption={solar ? "8 hành tinh · Sơ đồ so sánh" : "35 đại lượng · Quan hệ giữa các đơn vị"}
      nodes={nodes}
      edges={solar ? [] : related.map((u) => [unit, u.id])}
      selected={solar ? planet : unit}
      onSelect={choose}
    >
      <aside className="inspector" aria-label="Tra cứu tri thức">
        <div className="section">
          <div className="row section-title">
            <BookOpen />
            <h3>Tri thức</h3>
          </div>
          <div className="segmented">
            <button
              aria-pressed={solar}
              onClick={() => {
                setCatalog("planets");
                setAnswer("");
                setQ("");
              }}
            >
              <Globe2 />
              Hành tinh
            </button>
            <button
              aria-pressed={!solar}
              onClick={() => {
                setCatalog("units");
                setAnswer("");
                setQ("");
              }}
            >
              <Network />
              Đơn vị SI
            </button>
          </div>
          <form
            className="search"
            onSubmit={(e) => {
              e.preventDefault();
              ask(q);
            }}
          >
            <Search />
            <input
              type="search"
              aria-label="Tra cứu tri thức"
              placeholder="Tìm hoặc đặt câu hỏi…"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setAnswer("");
              }}
              maxLength={160}
            />
            <button aria-label="Tra cứu">
              <ArrowRight />
            </button>
          </form>
          {query && matches.length > 0 && (
            <div className="rows">
              {matches.map((m) => (
                <button key={m.id} onClick={() => ask(m.id)}>
                  {m.name} {"unit" in m ? " · " + m.id : ""}
                </button>
              ))}
            </div>
          )}
          {answer ? (
            <p className="hint" role="status">
              {answer}
            </p>
          ) : (
            <button
              className="example"
              onClick={() => ask(solar ? "Hành tinh nào lớn nhất?" : "Đơn vị đo lực là gì?")}
            >
              {solar ? "Hành tinh nào lớn nhất?" : "Đơn vị đo lực là gì?"}
            </button>
          )}
        </div>
        {solar ? (
          <div className="section detail">
            <h3 style={{ color: current.color }}>{current.name}</h3>
            <dl>
              {(Object.keys(metrics) as Metric[]).map((k) => (
                <div key={k}>
                  <dt>{metrics[k].label}</dt>
                  <dd>
                    {format(current[k])} {metrics[k].unit}
                  </dd>
                </div>
              ))}
            </dl>
            <select
              aria-label="So sánh theo"
              value={metric}
              onChange={(e) => {
                setMetric(e.target.value as Metric);
                setAnswer("");
              }}
            >
              {(Object.keys(metrics) as Metric[]).map((m) => (
                <option key={m} value={m}>
                  {metrics[m].label} ({metrics[m].unit})
                </option>
              ))}
            </select>
            <div className="bars">
              {planets.map((p) => (
                <button key={p.id} aria-pressed={p.id === planet} onClick={() => choose(p.id)}>
                  <span>{p.name}</span>
                  <i style={{ background: p.color, width: (100 * p[metric]) / max + "%" }} />
                  <b>{format(p[metric])}</b>
                </button>
              ))}
            </div>
            <p className="hint">
              Thanh so sánh theo tỉ lệ tuyến tính. Cảnh 3D dùng kích thước thu gọn để dễ chọn, vị trí chỉ
              minh họa.
            </p>
          </div>
        ) : (
          <div className="section detail">
            <select aria-label="Chọn đại lượng" value={unit} onChange={(e) => choose(e.target.value)}>
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} · {u.id}
                </option>
              ))}
            </select>
            <h3>{selected.name}</h3>
            <p>
              {selected.unit} ({selected.id})
            </p>
            <strong className="formula">{selected.formula ?? "Đơn vị cơ bản của SI"}</strong>
            <p className="hint">Chọn đại lượng liên quan để xem tiếp.</p>
            <div className="rows">
              {related.map((u) => (
                <button key={u.id} onClick={() => choose(u.id)}>
                  <i style={{ background: selected.links.includes(u.id) ? "#ffbf6a" : "#aa9bff" }} />
                  <span>
                    {u.name} · {u.id}
                  </span>
                  <ArrowRight />
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="section detail">
          <a target="_blank" rel="noreferrer" href={source.url}>
            {source.provider}
            <ExternalLink />
          </a>
          <p className="hint">
            {source.note} {provenance.license} · {provenance.checked}
          </p>
        </div>
      </aside>
    </Stage>
  );
}

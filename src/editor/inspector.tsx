import { useState, type Dispatch } from "react";
import {
  Atom,
  Box,
  ChevronRight,
  Copy,
  Focus,
  Hexagon,
  Layers3,
  Minus,
  Move3d,
  Plus,
  Redo2,
  Rotate3d,
  RotateCcw,
  Scaling,
  Trash2,
  Undo2,
} from "lucide-react";
import { IconButton } from "../scene/stage";
import { MAX_OBJECTS, tools, type Edit, type History, type Tool } from "./model";
import type { SpatialEntity } from "../spatial-core/types";

const palette = ["#47e8ff", "#a794ff", "#ffb55c", "#51e8ae", "#ff82a7", "#f3f6ff"];
const kinds = { box: Box, icosahedron: Hexagon, sphere: Atom };
const toolLabels = ["Di chuyển", "Xoay", "Tỉ lệ"];
const icons = [Move3d, Rotate3d, Scaling];
function NumberField({
  label,
  value,
  step,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  step: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      type="number"
      inputMode="decimal"
      aria-label={label}
      value={draft ?? +value.toFixed(3)}
      min={min}
      max={max}
      step={step}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => {
        if (draft && Number.isFinite(+draft)) onChange(Math.min(max, Math.max(min, +draft)));
        setDraft(null);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") event.currentTarget.blur();
        if (event.key === "Escape") setDraft(null);
      }}
    />
  );
}

export function Inspector({
  history,
  dispatch,
  open,
}: {
  history: History;
  dispatch: Dispatch<Edit>;
  open: (mode: "project" | "knowledge") => void;
}) {
  const { items, id } = history.current;
  const selected = items.find((e) => e.id === id)!;
  const [tool, setTool] = useState<Tool>("position");
  const step = tool === "position" ? 0.25 : tool === "rotation" ? 15 : 0.1;
  const factor = tool === "rotation" ? Math.PI / 180 : 1;
  const min = tool === "rotation" ? -360 : tool === "scale" ? 0.1 : -100;
  const max = tool === "rotation" ? 360 : tool === "scale" ? 5 : 100;
  const title = toolLabels[tools.indexOf(tool)];
  return (
    <aside className="inspector" aria-label="Bảng điều khiển vật thể">
      <div className="section">
        <div className="row section-title">
          <Layers3 />
          <h3>Vật thể</h3>
          <span className="count">{items.length}</span>
          <span className="grow" />
          <IconButton
            title="Hoàn tác"
            disabled={!history.past.length}
            onClick={() => dispatch({ type: "undo" })}
          >
            <Undo2 />
          </IconButton>
          <IconButton
            title="Làm lại"
            disabled={!history.future.length}
            onClick={() => dispatch({ type: "redo" })}
          >
            <Redo2 />
          </IconButton>
        </div>
        <div className="object-list">
          {items.map((e) => (
            <ObjectRow
              key={e.id}
              entity={e}
              active={id === e.id}
              select={() => dispatch({ type: "select", id: e.id })}
            />
          ))}
        </div>
      </div>
      <div className="section attributes" key={id}>
        <div className="row section-title">
          <Focus />
          <h3>Thuộc tính</h3>
          <span className="grow" />
          <IconButton
            title="Nhân bản"
            disabled={items.length >= MAX_OBJECTS}
            onClick={() => dispatch({ type: "duplicate" })}
          >
            <Copy />
          </IconButton>
          <IconButton
            title="Xóa vật thể"
            disabled={items.length === 1}
            onClick={() => dispatch({ type: "remove" })}
          >
            <Trash2 />
          </IconButton>
        </div>
        <input
          className="name"
          key={selected.name}
          aria-label="Tên vật thể"
          maxLength={60}
          defaultValue={selected.name}
          onBlur={(event) => {
            const el = event.currentTarget;
            el.value = el.value.trim() || selected.name;
            dispatch({ type: "style", name: el.value });
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") event.currentTarget.value = selected.name;
            if (event.key === "Enter" || event.key === "Escape") event.currentTarget.blur();
          }}
        />
        <div className="palette row">
          <span>Màu sắc</span>
          <span className="grow" />
          {palette.map((color, i) => (
            <button
              key={color}
              aria-label={["Lam", "Tím", "Cam", "Lục", "Hồng", "Trắng"][i]}
              style={{ background: color }}
              aria-pressed={color === selected.color}
              onClick={() => dispatch({ type: "style", color })}
            />
          ))}
        </div>
        <div className="segmented">
          {tools.map((key, i) => {
            const Glyph = icons[i];
            return (
              <button key={key} aria-pressed={tool === key} onClick={() => setTool(key)}>
                <Glyph />
                {toolLabels[i]}
              </button>
            );
          })}
        </div>
        <div key={tool} className="axes">
          {([0, 1, 2] as const).map((axis) => {
            const letter = "XYZ"[axis];
            const value = selected.transform[tool][axis] / factor;
            function set(n: number) {
              dispatch({ type: "change", key: tool, axis, value: +n.toFixed(4) * factor });
            }
            return (
              <div className="axis" key={axis}>
                <strong>{letter}</strong>
                <IconButton
                  title={letter + "−"}
                  disabled={value <= min}
                  onClick={() => set(Math.max(min, value - step))}
                >
                  <Minus />
                </IconButton>
                <NumberField
                  label={title + " " + letter}
                  value={value}
                  step={step}
                  min={min}
                  max={max}
                  onChange={set}
                />
                <IconButton
                  title={letter + "+"}
                  disabled={value >= max}
                  onClick={() => set(Math.min(max, value + step))}
                >
                  <Plus />
                </IconButton>
              </div>
            );
          })}
        </div>
        <button className="subtle" onClick={() => dispatch({ type: "reset" })}>
          <RotateCcw />
          Đặt lại biến đổi
        </button>
        {(id === "project" || id === "knowledge") && (
          <button className="primary" onClick={() => open(id)}>
            Mở {id === "project" ? "dự án GitHub" : "thư viện tri thức"}
            <ChevronRight />
          </button>
        )}
      </div>
    </aside>
  );
}

function ObjectRow({
  entity,
  active,
  select,
}: {
  entity: SpatialEntity;
  active: boolean;
  select: () => void;
}) {
  const Glyph = kinds[entity.kind];
  return (
    <button className="object-row" aria-pressed={active} onClick={select}>
      <Glyph style={{ color: entity.color }} />
      <span>{entity.name}</span>
      {active && <i />}
    </button>
  );
}

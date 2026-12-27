// Public numerical facts, not redistributed articles. Labels, tags and visual encodings are HOLO's.
export const sources = {
  planets: {
    provider: "NASA/JPL · Planetary Physical Parameters",
    url: "https://ssd.jpl.nasa.gov/planets/phys_par.html",
    note: "Bảng hành tinh · giá trị trung tâm, không hiển thị độ bất định.",
  },
  units: {
    provider: "NIST · SP 811, Chương 4",
    url: "https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-4-two-classes-si-units-and-si-prefixes",
    note: "Bảng 1–3 · ký hiệu và quan hệ đại số của các đơn vị SI.",
  },
};
export const provenance = {
  checked: "2026-12-27",
  license: "Apache-2.0 (biên soạn HOLO)",
  scope: "Các giá trị và ký hiệu lấy từ bảng nguồn.",
};

export const metrics = {
  radius: { label: "Bán kính trung bình", unit: "km" },
  mass: { label: "Khối lượng", unit: "× 10²⁴ kg" },
  period: { label: "Chu kỳ quỹ đạo thiên văn", unit: "năm" },
};
export type Metric = keyof typeof metrics;
export const planets = [
  {
    id: "mercury",
    name: "Sao Thủy",
    radius: 2439.4,
    mass: 0.330103,
    period: 0.2408467,
    color: "#c2b7a7",
  },
  { id: "venus", name: "Sao Kim", radius: 6051.8, mass: 4.86731, period: 0.61519726, color: "#ffcb72" },
  {
    id: "earth",
    name: "Trái Đất",
    radius: 6371.0084,
    mass: 5.97217,
    period: 1.0000174,
    color: "#46c7ff",
  },
  { id: "mars", name: "Sao Hỏa", radius: 3389.5, mass: 0.641691, period: 1.8808476, color: "#ff805a" },
  { id: "jupiter", name: "Sao Mộc", radius: 69911, mass: 1898.125, period: 11.862615, color: "#edb98d" },
  { id: "saturn", name: "Sao Thổ", radius: 58232, mass: 568.317, period: 29.447498, color: "#ffdb97" },
  {
    id: "uranus",
    name: "Sao Thiên Vương",
    radius: 25362,
    mass: 86.8099,
    period: 84.016846,
    color: "#6fedec",
  },
  {
    id: "neptune",
    name: "Sao Hải Vương",
    radius: 24622,
    mass: 102.4092,
    period: 164.79132,
    color: "#678fff",
  },
];
export function format(n: number) {
  return n.toLocaleString("vi-VN", { maximumFractionDigits: 9 });
}

type Row = [string, string, string, string?, string?];
const rows: Row[] = [
  ["m", "Độ dài", "mét"],
  ["kg", "Khối lượng", "kilôgam"],
  ["s", "Thời gian", "giây"],
  ["A", "Cường độ dòng điện", "ampe"],
  ["K", "Nhiệt độ nhiệt động", "kelvin"],
  ["mol", "Lượng chất", "mol"],
  ["cd", "Cường độ sáng", "candela"],
  ["m²", "Diện tích", "mét vuông", "m × m", "m"],
  ["m³", "Thể tích", "mét khối", "m² × m", "m² m"],
  ["m/s", "Tốc độ", "mét trên giây", "m / s", "m s"],
  ["m/s²", "Gia tốc", "mét trên giây bình phương", "m / s²", "m/s s"],
  ["kg/m³", "Khối lượng riêng", "kilôgam trên mét khối", "kg / m³", "kg m³"],
  ["mol/m³", "Nồng độ mol", "mol trên mét khối", "mol / m³", "mol m³"],
  ["rad", "Góc phẳng", "radian", "m / m", "m"],
  ["sr", "Góc khối", "steradian", "m² / m²", "m²"],
  ["Hz", "Tần số", "hertz", "1 / s", "s"],
  ["N", "Lực", "newton", "kg · m / s²", "kg m/s²"],
  ["Pa", "Áp suất", "pascal", "N / m²", "N m²"],
  ["J", "Năng lượng", "joule", "N · m", "N m"],
  ["W", "Công suất", "watt", "J / s", "J s"],
  ["C", "Điện tích", "coulomb", "s · A", "s A"],
  ["V", "Hiệu điện thế", "volt", "W / A", "W A"],
  ["F", "Điện dung", "farad", "C / V", "C V"],
  ["Ω", "Điện trở", "ohm", "V / A", "V A"],
  ["S", "Điện dẫn", "siemens", "A / V", "A V"],
  ["Wb", "Từ thông", "weber", "V · s", "V s"],
  ["T", "Mật độ từ thông", "tesla", "Wb / m²", "Wb m²"],
  ["H", "Độ tự cảm", "henry", "Wb / A", "Wb A"],
  ["°C", "Nhiệt độ Celsius", "độ Celsius", "1 °C chênh lệch bằng 1 K chênh lệch", "K"],
  ["lm", "Quang thông", "lumen", "cd · sr", "cd sr"],
  ["lx", "Độ rọi", "lux", "lm / m²", "lm m²"],
  ["Bq", "Hoạt độ phóng xạ", "becquerel", "1 / s", "s"],
  ["Gy", "Liều hấp thụ", "gray", "J / kg", "J kg"],
  ["Sv", "Liều tương đương", "sievert", "J / kg", "J kg"],
  ["kat", "Hoạt độ xúc tác", "katal", "mol / s", "mol s"],
];
export const units = rows.map(([id, name, unit, formula, refs]) => ({
  id,
  name,
  unit,
  formula,
  links: refs?.split(" ") ?? [],
}));
export function neighbors(id: string) {
  const links = units.find((u) => u.id === id)?.links ?? [];
  return units.filter((u) => links.includes(u.id) || u.links.includes(id));
}
export function fold(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d")
    .replace(/[?!.]/g, "")
    .trim();
}

// Small deterministic queries: no model, access token or requests to another service.
export function lookup(question: string) {
  const q = fold(question);
  const planetQuery = q
    .replace(/^(ban kinh( trung binh)?|khoi luong|chu ky( quy dao)?) (cua )?/, "")
    .replace(/ (la gi|la bao nhieu)$/, "");
  const byName = planets.find((p) => planetQuery === fold(p.name) || planetQuery === p.id);
  const metric: Metric = /chu ky|quy dao|dai nhat|ngan nhat/.test(q)
    ? "period"
    : /khoi luong|nang|nhe/.test(q)
      ? "mass"
      : "radius";
  const lowest = /nho nhat|nhe nhat|ngan nhat|thap nhat/.test(q);
  const ranked =
    /^(hanh tinh|sao) (nao )?(co )?(ban kinh (trung binh )?|khoi luong |chu ky (quy dao )?)?(lon|nho|nang|nhe|dai|ngan|cao|thap) nhat( trong he mat troi)?$/.test(
      q,
    );
  const p =
    byName ??
    (ranked && /hanh tinh|sao/.test(q)
      ? [...planets].sort((a, b) => (a[metric] - b[metric]) * (lowest ? 1 : -1))[0]
      : null);
  if (p)
    return {
      catalog: "planets" as const,
      id: p.id,
      metric,
      answer: [p.name, metrics[metric].label, format(p[metric]) + " " + metrics[metric].unit].join(
        " · ",
      ),
    };
  const term = q
    .replace(/^(don vi (do |cua )?|cong thuc |ky hieu |tim )/, "")
    .replace(/ (la gi|la don vi gi|la bao nhieu)$/, "");
  const u =
    units.find((item) => item.id === question.trim()) ??
    units.find((item) => [item.name, item.unit].some((s) => fold(s) === term));
  if (u)
    return {
      catalog: "units" as const,
      id: u.id,
      metric,
      answer: [u.name, u.unit, u.id, u.formula].filter(Boolean).join(" · "),
    };
  return null;
}

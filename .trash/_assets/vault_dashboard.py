#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Genera el dashboard del vault (heatmap estilo GitHub + progreso por estado/area)
y lo incrusta dentro de README.md.

Uso:
    python _assets/vault_dashboard.py

Salida:
    _assets/vault-actividad.svg   -> heatmap de crecimiento (notas creadas/dia)
    _assets/vault-progreso.svg    -> barra de estado + barras por area (stack/*)
    README.md                     -> bloque entre <!-- vault-dashboard:start/end -->

No toca _private/ ni el contenido de las notas: solo lee el frontmatter.
"""
import os
import re
import sys
import html
import datetime
import collections

ASSETS = os.path.dirname(os.path.abspath(__file__))
VAULT = os.path.dirname(ASSETS)

SKIP_DIRS = {
    ".obsidian", ".git", ".trash", ".dashboard-backup",
    ".stfolder", "_private", "_assets", "node_modules",
}

# --- Paleta (oscuro con acento #811fd1) --------------------------------------
ACCENT = "#811fd1"
PANEL_BG = "#150f1c"
PANEL_BORDER = "#2a2136"
TXT = "#cbbcd8"
TXT_DIM = "#8b7d95"
HEAT = ["#241c2e", "#472a63", "#6b2f9c", ACCENT, "#c084fc"]  # 0,1,2-3,4-7,8+
ESTADO_COLORS = {
    "semilla": "#4e3d5c",
    "creciendo": ACCENT,
    "evergreen": "#c9a3ff",
}
MESES = ["ene", "feb", "mar", "abr", "may", "jun",
         "jul", "ago", "sep", "oct", "nov", "dic"]
DIAS = ["Lun", "Mié", "Vie"]
FONT = ("-apple-system,BlinkMacSystemFont,'Segoe UI',"
        "Helvetica,Arial,sans-serif")

# Pon True para volver a incluir el gráfico de barras por área en el README.
INCLUIR_AREAS = False


# --- Lectura de notas --------------------------------------------------------
def to_date(v):
    if isinstance(v, datetime.datetime):
        return v.date()
    if isinstance(v, datetime.date):
        return v
    if isinstance(v, str):
        m = re.match(r"(\d{4})-(\d{2})-(\d{2})", v.strip())
        if m:
            try:
                return datetime.date(*(int(g) for g in m.groups()))
            except ValueError:
                return None
    return None


def parse_frontmatter(text):
    m = re.match(r"^\ufeff?---[ \t]*\r?\n(.*?)\r?\n---[ \t]*(\r?\n|$)",
                 text, re.S)
    if not m:
        return None
    try:
        import yaml
        data = yaml.safe_load(m.group(1))
    except Exception:
        return None
    return data if isinstance(data, dict) else None


def collect():
    total = 0
    estado = collections.Counter()
    stacks = collections.Counter()
    created = collections.Counter()      # date -> n notas creadas
    last_updated = None
    first_created = None
    for dirpath, dirnames, filenames in os.walk(VAULT):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for name in filenames:
            if not name.lower().endswith(".md"):
                continue
            if re.match(r"dashboard.*\.md$", name, re.I):
                continue
            path = os.path.join(dirpath, name)
            try:
                if os.path.getsize(path) == 0:
                    continue
                with open(path, encoding="utf-8", errors="ignore") as fh:
                    text = fh.read(6000)
            except OSError:
                continue
            fm = parse_frontmatter(text)
            if not fm:
                continue
            total += 1
            est = str(fm.get("estado", "")).strip().lower()
            if est:
                estado[est] += 1
            tags = fm.get("tags") or []
            if isinstance(tags, str):
                tags = [tags]
            for t in tags:
                if isinstance(t, str) and t.startswith("stack/"):
                    stacks[t[len("stack/"):]] += 1
            c = to_date(fm.get("created"))
            if c:
                created[c] += 1
                if first_created is None or c < first_created:
                    first_created = c
            u = to_date(fm.get("updated"))
            if u and (last_updated is None or u > last_updated):
                last_updated = u
    return {
        "total": total, "estado": estado, "stacks": stacks,
        "created": created, "first": first_created, "last": last_updated,
    }


# --- SVG: heatmap ------------------------------------------------------------
def heat_level(n):
    if n <= 0:
        return 0
    if n == 1:
        return 1
    if n <= 3:
        return 2
    if n <= 7:
        return 3
    return 4


def render_heatmap(created, today):
    PAD, LEFT, CELL, GAP = 20, 34, 12, 3
    STEP = CELL + GAP
    start = today - datetime.timedelta(days=364)
    start -= datetime.timedelta(days=start.weekday())        # lunes
    weeks = (today - start).days // 7 + 1
    grid_x, grid_y = PAD + LEFT, PAD + 18
    legend_h = 26
    W = PAD + LEFT + weeks * STEP + PAD
    H = PAD + 18 + 7 * STEP + legend_h + PAD

    p = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" '
         f'viewBox="0 0 {W} {H}" font-family="{FONT}" font-size="11">',
         f'<rect x="0.5" y="0.5" width="{W-1}" height="{H-1}" rx="14" '
         f'fill="{PANEL_BG}" stroke="{PANEL_BORDER}"/>']

    # etiquetas de dia
    for d, lbl in ((0, DIAS[0]), (2, DIAS[1]), (4, DIAS[2])):
        y = grid_y + d * STEP + CELL - 2
        p.append(f'<text x="{PAD+LEFT-8}" y="{y}" text-anchor="end" '
                 f'fill="{TXT_DIM}">{lbl}</text>')

    # cuadricula
    last_month = None
    label_x = -999
    for w in range(weeks):
        for d in range(7):
            day = start + datetime.timedelta(days=w * 7 + d)
            x = grid_x + w * STEP
            y = grid_y + d * STEP
            if day > today:
                continue
            n = created.get(day, 0)
            color = HEAT[heat_level(n)]
            p.append(f'<rect x="{x}" y="{y}" width="{CELL}" height="{CELL}" '
                     f'rx="2.5" fill="{color}">'
                     f'<title>{day.isoformat()}: {n} nota(s)</title></rect>')
        # etiqueta de mes en la primera semana del mes
        day0 = start + datetime.timedelta(days=w * 7)
        if day0.month != last_month:
            x = grid_x + w * STEP
            if x - label_x >= 26:
                p.append(f'<text x="{x}" y="{grid_y-5}" fill="{TXT_DIM}">'
                         f'{MESES[day0.month-1]}</text>')
                label_x = x
            last_month = day0.month

    # leyenda
    ly = grid_y + 7 * STEP + 12
    squares_w = 5 * (10 + GAP)
    total_w = squares_w + 78
    lx = W - PAD - total_w
    p.append(f'<text x="{lx}" y="{ly+9}" fill="{TXT_DIM}">Menos</text>')
    sx = lx + 42
    for i, c in enumerate(HEAT):
        p.append(f'<rect x="{sx + i*(10+GAP)}" y="{ly}" width="10" '
                 f'height="10" rx="2.5" fill="{c}"/>')
    p.append(f'<text x="{sx + squares_w + 8}" y="{ly+9}" '
             f'fill="{TXT_DIM}">Más</text>')

    p.append("</svg>")
    return "".join(p)


# --- SVG: progreso -----------------------------------------------------------
def render_progress(stats):
    W, PAD = 869, 20
    order = ["semilla", "creciendo", "evergreen"]
    counts = [(e, stats["estado"].get(e, 0)) for e in order]
    extra = [(e, n) for e, n in stats["estado"].items() if e not in order]
    counts += extra
    total = sum(n for _, n in counts) or 1

    stacks = stats["stacks"].most_common(6)
    max_stack = max((n for _, n in stacks), default=1)

    bar_x, bar_w = PAD, W - 2 * PAD
    y = PAD + 8
    p = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="300" '
         f'viewBox="0 0 {W} 300" font-family="{FONT}" font-size="12">',
         f'<rect x="0.5" y="0.5" width="{W-1}" height="299" rx="14" '
         f'fill="{PANEL_BG}" stroke="{PANEL_BORDER}"/>']

    # --- barra de estado
    p.append(f'<text x="{PAD}" y="{y+12}" fill="{TXT}" font-size="13" '
             f'font-weight="600">Progreso por estado</text>')
    y += 26
    bx = bar_x
    seg_h = 22
    for name, n in counts:
        if n == 0:
            continue
        w = max(2, round(bar_w * n / total))
        color = ESTADO_COLORS.get(name, "#7a5a92")
        p.append(f'<rect x="{bx}" y="{y}" width="{w}" height="{seg_h}" '
                 f'fill="{color}"><title>{html.escape(name)}: {n}</title></rect>')
        if w > 34:
            txt_col = "#f4ecff" if name != "semilla" else "#d9cfe6"
            p.append(f'<text x="{bx+w/2}" y="{y+15}" text-anchor="middle" '
                     f'fill="{txt_col}" font-weight="600">{n}</text>')
        bx += w
    y += seg_h + 20

    # leyenda de estado
    lx = bar_x
    for name, n in counts:
        color = ESTADO_COLORS.get(name, "#7a5a92")
        pct = round(n * 100 / total)
        p.append(f'<rect x="{lx}" y="{y-9}" width="10" height="10" rx="2.5" '
                 f'fill="{color}"/>')
        label = f'{name} · {n} ({pct}%)'
        p.append(f'<text x="{lx+15}" y="{y}" fill="{TXT}">{label}</text>')
        lx += 15 + 8 * len(label) + 22
    y += 30

    # --- barras por area
    p.append(f'<text x="{PAD}" y="{y+12}" fill="{TXT}" font-size="13" '
             f'font-weight="600">Notas por área</text>')
    y += 26
    label_w = 96
    area_x = bar_x + label_w
    area_w = W - PAD - area_x - 46
    for name, n in stacks:
        p.append(f'<text x="{bar_x}" y="{y+11}" fill="{TXT}">'
                 f'{html.escape(name)}</text>')
        p.append(f'<rect x="{area_x}" y="{y}" width="{area_w}" height="14" '
                 f'rx="7" fill="#241c2e"/>')
        w = max(3, round(area_w * n / max_stack))
        p.append(f'<rect x="{area_x}" y="{y}" width="{w}" height="14" rx="7" '
                 f'fill="{ACCENT}"/>')
        p.append(f'<text x="{area_x+area_w+8}" y="{y+11}" fill="{TXT_DIM}">'
                 f'{n}</text>')
        y += 24

    return "".join(p) + "</svg>"


# --- README ------------------------------------------------------------------
START = "<!-- vault-dashboard:start -->"
END = "<!-- vault-dashboard:end -->"


def build_block(stats, today):
    total = stats["total"]
    e = stats["estado"]
    sem = e.get("semilla", 0)
    cre = e.get("creciendo", 0)
    eve = e.get("evergreen", 0)
    n_stack = len(stats["stacks"])
    last = stats["last"].isoformat() if stats["last"] else "—"
    first = stats["first"].isoformat() if stats["first"] else "—"
    lines = [
        START,
        "## Estado del vault",
        "",
        "![Actividad del vault](_assets/vault-actividad.svg)",
        "",
        "| Total | 🌱 Semilla | 🌿 Creciendo | 🌳 Evergreen |",
        "|------:|-----------:|-------------:|-------------:|",
        f"| {total} | {sem} | {cre} | {eve} |",
        "",
        f"<sub>{n_stack} áreas · {first} → {last} · generado desde las notas del vault</sub>",
    ]
    if INCLUIR_AREAS:
        lines += ["", "![Progreso por área](_assets/vault-progreso.svg)"]
    lines += ["", END]
    return "\n".join(lines)


def update_readme(block):
    path = os.path.join(VAULT, "README.md")
    with open(path, encoding="utf-8") as fh:
        text = fh.read()
    nl = "\r\n" if "\r\n" in text else "\n"
    body = block.replace("\n", nl) if nl == "\r\n" else block
    if START in text and END in text:
        new = re.sub(re.escape(START) + r".*?" + re.escape(END),
                     lambda _m: body + nl, text, flags=re.S)
    else:
        # insertar tras el frontmatter y el primer bloque de cita
        m = re.match(r"^\ufeff?---.*?\r?\n---\r?\n", text, re.S)
        insert_at = m.end() if m else 0
        idx = text.find("\n## ", insert_at)
        insert_at = (idx + 1) if idx != -1 else len(text)
        new = text[:insert_at] + body + nl + nl + text[insert_at:]
    if new != text:
        with open(path, "w", encoding="utf-8", newline="") as fh:
            fh.write(new)
        return True
    return False


def main():
    stats = collect()
    today = datetime.date.today()
    with open(os.path.join(ASSETS, "vault-actividad.svg"), "w",
              encoding="utf-8", newline="") as fh:
        fh.write(render_heatmap(stats["created"], today))
    with open(os.path.join(ASSETS, "vault-progreso.svg"), "w",
              encoding="utf-8", newline="") as fh:
        fh.write(render_progress(stats))
    changed = update_readme(build_block(stats, today))
    print(f"Notas: {stats['total']} | estado: {dict(stats['estado'])}")
    print(f"Areas: {dict(stats['stacks'])}")
    print(f"README {'actualizado' if changed else 'sin cambios'}.")


if __name__ == "__main__":
    sys.exit(main())

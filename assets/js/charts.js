// Hugo Vega-Lite render hook. Dependencies are served from the site's assets,
// fingerprinted by Hugo, and loaded only on pages that contain a chart.
const figures = [...document.querySelectorAll("figure[data-vega-lite]")];
const states = new Map();

function loadScript(src, integrity) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    const url = new URL(src, window.location.href);

    if (
    window.location.protocol === "https:" &&
    url.protocol === "http:" &&
    url.host === window.location.host
    ) {
    url.protocol = "https:";
    }

    script.src = url.href;
    script.integrity = integrity;
    script.crossOrigin = "anonymous";
    script.onload = resolve;
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.append(script);
  });
}

async function loadLibraries(first) {
  const d = first.dataset;
  await loadScript(d.vegaSrc, d.vegaIntegrity);
  await loadScript(d.liteSrc, d.liteIntegrity);
  await loadScript(d.embedSrc, d.embedIntegrity);
  if (typeof window.vegaEmbed !== "function") {
    throw new Error("Vega-Embed did not initialise.");
  }
}

const transparent = (color) =>
  color === "transparent" || color === "rgba(0, 0, 0, 0)";

function readTheme(figure) {
  const style = getComputedStyle(figure);
  const css = (name, fallback) =>
    style.getPropertyValue(name).trim() || fallback;

  // Read the actual background, rather than assuming the OS colour preference.
  // This also handles themes that have an independent light/dark toggle.
  let background = "";
  for (let el = figure; el; el = el.parentElement) {
    const color = getComputedStyle(el).backgroundColor;
    if (!transparent(color)) {
      background = color;
      break;
    }
  }
  const scheme = getComputedStyle(document.documentElement).colorScheme;
  background ||= scheme === "dark" ? "#171717" : "#ffffff";

  return {
    foreground: css("--vl-foreground", style.color),
    background: css("--vl-background", background),
    font: css("--vl-font", style.fontFamily),
    grid: css("--vl-grid", "rgba(127, 127, 127, 0.20)"),
    axis: css("--vl-axis", "rgba(127, 127, 127, 0.65)"),
    colors: [
      css("--vl-series-1", "#4689c8"),
      css("--vl-series-2", "#d98943"),
      css("--vl-series-3", "#4caa87"),
      css("--vl-series-4", "#b879bd"),
      css("--vl-series-5", "#c36c77"),
      css("--vl-series-6", "#8195a9")
    ]
  };
}

function themeSpec(raw, t) {
  const spec = JSON.parse(raw);
  if (!spec || Array.isArray(spec) || typeof spec !== "object") {
    throw new Error("Expected a Vega-Lite JSON object.");
  }
  // Supply defaults only; any explicit values in the chart take precedence.
  const defaults = {
    background: t.background,
    font: t.font,
    view: { stroke: null },
    title: { color: t.foreground, fontSize: 15, fontWeight: "normal", anchor: "start" },
    axis: {
      labelColor: t.foreground, titleColor: t.foreground,
      gridColor: t.grid, domainColor: t.axis, tickColor: t.axis,
      labelFontSize: 11, titleFontSize: 12, titleFontWeight: "normal",
      titlePadding: 10, labelPadding: 5
    },
    legend: {
      labelColor: t.foreground, titleColor: t.foreground,
      labelFontSize: 11, titleFontSize: 12, titleFontWeight: "normal"
    },
    header: { labelColor: t.foreground, titleColor: t.foreground },
    text: { color: t.foreground },
    range: { category: t.colors },
    line: { strokeWidth: 2.25, color: t.colors[0] },
    point: { color: t.colors[0] },
    bar: { color: t.colors[0] }
  };
  const custom = spec.config || {};
  spec.config = { ...defaults, ...custom };
  for (const section of ["view", "title", "axis", "legend", "header", "text", "range", "line", "point", "bar"]) {
    spec.config[section] = { ...defaults[section], ...custom[section] };
  }

  // Container sizing is supported for unit and layered charts, not generally
  // for facet, repeat or concatenated views. Explicit dimensions are retained.
  const encoding = spec.encoding || {};
  if ((spec.mark || spec.layer) && !encoding.row && !encoding.column && !encoding.facet) {
    spec.width ??= "container";
    spec.height ??= 280;
  }

  // The integration owns these options; don't let a chart's embedded options
  // override the interpreter, renderer or external-editor policy.
  if (spec.usermeta && typeof spec.usermeta === "object") {
    delete spec.usermeta.embedOptions;
  }
  return spec;
}

function init(figure) {
  const state = {
    figure,
    view: figure.querySelector(".vl-chart-view"),
    status: figure.querySelector(".vl-chart-status"),
    tools: figure.querySelector(".vl-chart-tools"),
    result: null,
    themeKey: null
  };
  states.set(figure, state);
  state.status.textContent = "Loading graph…";

  for (const button of state.tools.querySelectorAll("button[data-export]")) {
    button.addEventListener("click", async () => {
      if (!state.result) return;
      button.disabled = true;
      try {
        const format = button.dataset.export;
        const url = await state.result.view.toImageURL(format, format === "png" ? 2 : 1);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${figure.dataset.chartName}.${format}`;
        document.body.append(link);
        link.click();
        link.remove();
      } catch (error) {
        showError(state, "Unable to export this graph.", error);
      } finally {
        button.disabled = false;
      }
    });
  }
  return state;
}

function showError(state, message, error) {
  state.status.textContent = message;
  state.status.hidden = false;
  console.error("[Vega-Lite]", error);
}

async function render(state) {
  const theme = readTheme(state.figure);
  const key = JSON.stringify(theme);
  if (state.result && state.themeKey === key) return;

  try {
    const spec = themeSpec(state.figure.dataset.spec, theme);
    state.tools.hidden = true;
    state.status.hidden = false;
    state.status.textContent = "Loading graph…";

    state.result?.finalize();
    state.result = null;
    state.view.replaceChildren();

    // ast:true uses Vega's expression interpreter, avoiding unsafe-eval.
    // This is for trusted, author-written specifications, not arbitrary input.
    state.result = await window.vegaEmbed(state.view, spec, {
      mode: "vega-lite",
      renderer: "svg",
      ast: true,
      actions: false,
      defaultStyle: false,
      tooltip: { disableDefaultStyle: true }
    });

    state.themeKey = key;
    state.status.hidden = true;
    state.tools.hidden = false;
  } catch (error) {
    showError(state, "Unable to render this graph; see the browser console for details.", error);
  }
}

// Serialise updates to avoid a theme switch while Vega is initialising.
let queue = Promise.resolve();
let timer;
function refresh() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    queue = queue.then(() => Promise.all([...states.values()].map(render)))
      .catch(error => console.error("[Vega-Lite]", error));
  }, 60);
}

async function main() {
  if (figures.length === 0) return;
  for (const figure of figures) init(figure);
  try {
    await loadLibraries(figures[0]);
    await Promise.all([...states.values()].map(render));
  } catch (error) {
    for (const state of states.values()) {
      showError(state, "Unable to load the graphing libraries.", error);
    }
    return;
  }

  const observer = new MutationObserver(refresh);
  const opts = { attributes: true, attributeFilter: ["class", "style", "data-theme", "data-color-mode", "data-bs-theme"] };
  observer.observe(document.documentElement, opts);
  if (document.body) observer.observe(document.body, opts);
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", refresh);
  // Most Vega-Lite container-width charts resize on window resize natively.
  // Recheck fonts/colours as well in case the theme is responsive.
  window.addEventListener("resize", refresh, { passive: true });
}

main();

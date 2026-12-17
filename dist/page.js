(() => {
  // report-page/coverage-summary.mjs
  var METRICS = ["statements", "branches", "functions", "lines"];

  class CoverageSummary {
    static build(fileCoverage) {
      return {
        statements: CoverageSummary.count(Object.values(fileCoverage.s)),
        branches: CoverageSummary.count(Object.values(fileCoverage.b).flat()),
        functions: CoverageSummary.count(Object.values(fileCoverage.f)),
        lines: CoverageSummary.count([...CoverageSummary.getLineHits(fileCoverage).values()]),
        untestedFunctions: CoverageSummary.findUntestedFunctions(fileCoverage),
        uncoveredLines: CoverageSummary.findUncoveredLines(fileCoverage)
      };
    }
    static findUntestedFunctions(fileCoverage) {
      return Object.entries(fileCoverage.f).filter(([, hits]) => hits === 0).map(([id]) => fileCoverage.fnMap[id]).map(({ name, decl }) => ({
        line: decl.start.line,
        name: name.startsWith("(anonymous") ? null : name
      }));
    }
    static findUncoveredLines(fileCoverage) {
      const lines = [...CoverageSummary.getLineHits(fileCoverage)].sort(([a], [b]) => a - b);
      return lines.reduce((runs, [line, hits], index) => {
        if (hits > 0)
          return runs;
        const continues = index > 0 && lines[index - 1][1] === 0;
        return continues ? [...runs.slice(0, -1), [runs.at(-1)[0], line]] : [...runs, [line, line]];
      }, []);
    }
    static combine(coverages) {
      const sum = (metric, field) => coverages.reduce((total, one) => total + one[metric][field], 0);
      return Object.fromEntries(METRICS.map((metric) => [
        metric,
        CoverageSummary.toMetric(sum(metric, "covered"), sum(metric, "total"))
      ]));
    }
    static getLineHits(fileCoverage) {
      return Object.entries(fileCoverage.s).reduce((lines, [id, hits]) => {
        const line = fileCoverage.statementMap[id].start.line;
        return lines.set(line, Math.max(lines.get(line) ?? 0, hits));
      }, new Map);
    }
    static count(hits) {
      return CoverageSummary.toMetric(hits.filter((count) => count > 0).length, hits.length);
    }
    static toMetric(covered, total) {
      return { covered, total, pct: CoverageSummary.percent(covered, total) };
    }
    static percent(covered, total) {
      if (total === 0)
        return 100;
      return Math.floor(1000 * 100 * covered / total / 10) / 100;
    }
  }

  // report-page/page/dom.mjs
  var SVG_NS = "http://www.w3.org/2000/svg";

  class Dom {
    static create(tag, props = {}, children = []) {
      return Dom.fill(document.createElement(tag), props, children);
    }
    static createSvg(tag, props = {}, children = []) {
      return Dom.fill(document.createElementNS(SVG_NS, tag), props, children);
    }
    static fill(element, props, children) {
      Object.entries(props).forEach(([key, value]) => Dom.setProp(element, key, value));
      element.append(...children);
      return element;
    }
    static setProp(element, key, value) {
      if (key.startsWith("on"))
        return element.addEventListener(key.slice(2), value);
      if (key === "text")
        return element.textContent = value;
      return element.setAttribute(key, String(value));
    }
    static truncate(text, room) {
      return text.length > room ? `${text.slice(0, room - 1)}…` : text;
    }
    static createCopyButton(path) {
      const icon = Dom.createSvg("svg", { width: 12, height: 12, viewBox: "0 0 12 12" }, [
        Dom.createSvg("rect", { x: 3.5, y: 3.5, width: 7, height: 7, rx: 1.5 }),
        Dom.createSvg("path", { d: "M8.5 1.5h-6a1 1 0 0 0-1 1v6" })
      ]);
      const button = Dom.create("button", { class: "copy", title: `Copy ${path}` }, [icon]);
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        navigator.clipboard.writeText(path).then(() => Dom.flash(button, "copied"), () => Dom.flash(button, "failed"));
      });
      return button;
    }
    static flash(button, state) {
      button.classList.add(state);
      setTimeout(() => button.classList.remove(state), 1200);
    }
    static createNote(text) {
      return Dom.create("p", { class: "note", text });
    }
    static createNotRun(input) {
      const note = input.note ? `: ${input.note}` : "";
      return Dom.createNote(`Did not run. Step ${input.step} ${input.outcome}${note}.`);
    }
    static formatValue(cell) {
      if (cell.state === "notRun")
        return "not run";
      if (cell.state === "notInScope")
        return "–";
      return Number.isInteger(cell.value) ? String(cell.value) : cell.value.toFixed(1);
    }
  }

  // report-page/page/folder-tree.mjs
  var NOT_RUN = { state: "notRun" };
  var NOT_IN_SCOPE = { state: "notInScope" };
  var SCOPES = {
    source: (file) => !file.isTest,
    test: (file) => file.isTest,
    all: () => true
  };

  class FolderTree {
    static build(files, scope, sourceRoot) {
      return FolderTree.buildFolder(sourceRoot, files.filter(SCOPES[scope]));
    }
    static buildFolder(path, files) {
      const prefix = `${path}/`;
      const isDirect = (file) => !file.path.slice(prefix.length).includes("/");
      const names = [
        ...new Set(files.filter((f) => !isDirect(f)).map((f) => f.path.slice(prefix.length).split("/")[0]))
      ];
      const folders = names.map((name) => FolderTree.buildFolder(`${prefix}${name}`, files.filter((file) => file.path.startsWith(`${prefix}${name}/`))));
      const direct = files.filter(isDirect);
      const size = [...folders, ...direct].reduce((sum, node) => sum + FolderTree.getSize(node), 0);
      return { path, name: path.split("/").pop(), size, folders, files: direct };
    }
    static getSize(node) {
      return FolderTree.isFolder(node) ? node.size : Math.max(1, node.lines);
    }
    static isFolder(node) {
      return "folders" in node;
    }
    static getCell(node, category, window2) {
      if (!FolderTree.isFolder(node))
        return FolderTree.getFileCell(node, category, window2);
      const cells = FolderTree.listFiles(node).map((file) => FolderTree.getFileCell(file, category, window2));
      if (cells.some((cell) => cell.state === "notRun"))
        return NOT_RUN;
      const values = cells.filter((cell) => cell.state === undefined).map((cell) => cell.value);
      if (values.length === 0)
        return NOT_IN_SCOPE;
      const value = category.folder === "highest" ? Math.max(...values) : values.reduce((a, b) => a + b, 0);
      return { value, band: "none" };
    }
    static getFileCell(file, category, window2) {
      const cell = file.cells[category.id];
      return category.windowed ? cell[window2] : cell;
    }
    static listFindings(file, category, window2) {
      const findings = file.findings[category.id];
      return (category.windowed ? findings?.[window2] : findings) ?? [];
    }
    static listFiles(node) {
      if (!FolderTree.isFolder(node))
        return [node];
      return [...node.files, ...node.folders.flatMap((folder) => FolderTree.listFiles(folder))];
    }
    static listFolders(folder) {
      return [folder, ...folder.folders.flatMap((child) => FolderTree.listFolders(child))];
    }
    static find(root, path) {
      if (root.path === path)
        return root;
      const file = root.files.find((entry) => entry.path === path);
      if (file)
        return file;
      const folder = root.folders.find((entry) => path.startsWith(`${entry.path}/`) || entry.path === path);
      return folder ? FolderTree.find(folder, path) : null;
    }
  }

  // report-page/page/coverage-section.mjs
  var METRICS2 = ["statements", "branches", "functions", "lines"];
  var NOT_RUN2 = { state: "notRun" };
  var NOT_IN_SCOPE2 = { state: "notInScope" };

  class CoverageSection {
    static create(node, data) {
      const heading = Dom.create("h2", { text: "Coverage" });
      const coverage = CoverageSection.getCoverage(node);
      if (coverage.state === "notRun")
        return [heading, Dom.createNotRun(data.inputs.coverage)];
      if (coverage.state === "notInScope")
        return [heading, Dom.createNote("Test files have no coverage of their own: not in scope.")];
      return [
        heading,
        CoverageSection.createTable(coverage, CoverageSection.findHighestCrap(node)),
        CoverageSection.createLink(node)
      ];
    }
    static createLink(node) {
      if (!FolderTree.isFolder(node))
        return Dom.create("a", { href: node.coverageHref, text: "Open in the vitest report" });
      const href = `coverage/${node.path}/index.html`;
      return Dom.create("a", { href, text: "Open this folder's own files in the vitest report" });
    }
    static getCoverage(node) {
      if (!FolderTree.isFolder(node))
        return node.coverage;
      const coverages = FolderTree.listFiles(node).map((file) => file.coverage);
      if (coverages.some((coverage) => coverage.state === "notRun"))
        return NOT_RUN2;
      const counted = coverages.filter((coverage) => coverage.state === undefined);
      return counted.length ? CoverageSummary.combine(counted) : NOT_IN_SCOPE2;
    }
    static findHighestCrap(node) {
      const scored = FolderTree.listFiles(node).filter((file) => file.crap);
      if (scored.length === 0)
        return null;
      const top = scored.reduce((best, file) => file.crap.max > best.crap.max ? file : best);
      return { ...top.crap, path: FolderTree.isFolder(node) ? top.path : null };
    }
    static createTable(coverage, crap) {
      const row = (term, children) => [
        Dom.create("dt", { text: term }),
        Dom.create("dd", {}, children)
      ];
      return Dom.create("dl", {}, [
        ...METRICS2.flatMap((metric) => row(metric, CoverageSection.createMetric(coverage[metric]))),
        ...row("highest CRAP", [CoverageSection.describeCrap(crap)])
      ]);
    }
    static createMetric({ pct, covered, total }) {
      const level = CoverageSection.getLevel(pct);
      const fill = Dom.create("span", { style: `width: ${pct}%` });
      return [
        Dom.create("span", { class: `bar ${level}` }, [fill]),
        `${pct}% (${covered} of ${total})`
      ];
    }
    static getLevel(pct) {
      if (pct >= 80)
        return "good";
      return pct >= 50 ? "moderate" : "high";
    }
    static describeCrap(crap) {
      if (!crap)
        return "none: no functions scored";
      const parts = [String(crap.max), crap.label, crap.path && `in ${crap.path}`];
      return parts.filter(Boolean).join(", ");
    }
  }

  // report-page/band.mjs
  var CRAP_MODERATE = 10;
  var CRAP_HIGH = 30;
  var HIGH_SEVERITIES = new Set(["high", "critical"]);
  var BANDS = ["none", "moderate", "high"];

  class Band {
    static ofValue(category, value) {
      if (value >= category.high)
        return "high";
      return value >= category.moderate ? "moderate" : "none";
    }
    static ofComplexity(findingCount, crapMax) {
      if (findingCount > 0 || (crapMax ?? 0) >= CRAP_HIGH)
        return "high";
      return (crapMax ?? 0) >= CRAP_MODERATE ? "moderate" : "none";
    }
    static ofSecurity(severities) {
      if (severities.some((severity) => HIGH_SEVERITIES.has(severity)))
        return "high";
      return severities.length > 0 ? "moderate" : "none";
    }
    static compareWorstFirst(a, b) {
      return BANDS.indexOf(b) - BANDS.indexOf(a);
    }
  }

  // report-page/page/file-ranking.mjs
  class FileRanking {
    static rank(files, category, window2) {
      return files.map((file) => FileRanking.buildEntry(file, category, window2)).filter((entry) => FileRanking.isWorthListing(entry, category, window2)).sort((a, b) => FileRanking.compare(a, b, category));
    }
    static buildEntry(file, category, window2) {
      const cell = FolderTree.getFileCell(file, category, window2);
      return { file, cell, figures: FileRanking.buildFigures(file, cell, category) };
    }
    static isWorthListing({ file, cell }, category, window2) {
      const hasCommits = category.id === "changes" && cell.value > 0;
      const hasFindings = FolderTree.listFindings(file, category, window2).length > 0;
      return cell.band !== "none" || hasFindings || hasCommits;
    }
    static compare(a, b, category) {
      const crapOf = (entry) => category.id === "complexity" ? entry.file.crap?.max ?? 0 : 0;
      return Band.compareWorstFirst(a.cell.band, b.cell.band) || b.cell.value - a.cell.value || crapOf(b) - crapOf(a) || a.file.path.localeCompare(b.file.path);
    }
    static buildFigures(file, cell, category) {
      if (category.id === "complexity")
        return FileRanking.buildComplexityFigures(file, cell);
      const figure = (text) => ({ text, band: cell.band });
      if (category.id === "hotspots")
        return [figure(`score ${cell.value}`)];
      if (category.id === "changes")
        return [figure(`${cell.value} commits in the window`)];
      return [figure(FileRanking.describeFindingCount(cell.value))];
    }
    static buildComplexityFigures(file, cell) {
      const figure = (text, aloneBand) => ({
        text,
        band: aloneBand === cell.band ? cell.band : "none"
      });
      const count = figure(FileRanking.describeFindingCount(cell.value), Band.ofComplexity(cell.value, null));
      if (!file.crap)
        return [count];
      return [count, figure(`highest CRAP ${file.crap.max}`, Band.ofComplexity(0, file.crap.max))];
    }
    static describeFindingCount(count) {
      return count === 1 ? "1 finding" : `${count} findings`;
    }
  }

  // report-page/page/size-section.mjs
  class SizeSection {
    static create(node) {
      const items = FolderTree.isFolder(node) ? SizeSection.describeFolder(node) : [`${node.lines} lines of code`];
      return [
        Dom.create("h2", { text: "Size" }),
        Dom.create("ul", {}, items.map((text) => Dom.create("li", { text })))
      ];
    }
    static describeFolder(folder) {
      const files = FolderTree.listFiles(folder);
      const folders = FolderTree.listFolders(folder).length - 1;
      const lines = files.reduce((sum, file) => sum + file.lines, 0);
      return [
        `Immediate children: ${SizeSection.count(folder.folders.length, "folder", "folders")}, ${SizeSection.count(folder.files.length, "file", "files")}`,
        `${SizeSection.count(files.length, "file", "files")} in ${SizeSection.count(folders, "sub-directory", "sub-directories")}`,
        `Total LOC: ${lines}`
      ];
    }
    static count(n, one, many) {
      return `${n} ${n === 1 ? one : many}`;
    }
  }

  // report-page/page/violation-ranking.mjs
  var SEVERITIES = ["critical", "high", "medium", "low"];
  var GROUP_BANDS = {
    complexity: () => "high",
    security: (group) => Band.ofSecurity([group.name]),
    hotspots: (_group, fileBand) => fileBand
  };

  class ViolationRanking {
    static rank(findings, category, fileBand) {
      return [...new Set(findings.map((finding) => finding.group))].map((name) => ViolationRanking.buildGroup(name, findings, category, fileBand)).sort((a, b) => ViolationRanking.compareGroups(a, b, category)).flatMap((group) => group.findings.map((finding) => ({ finding, band: group.band })));
    }
    static buildGroup(name, findings, category, fileBand) {
      const members = findings.filter((finding) => finding.group === name).sort(ViolationRanking.compareFindings);
      const group = { name, findings: members };
      const bandOf = GROUP_BANDS[category.id] ?? (() => Band.ofValue(category, members.length));
      return { ...group, band: bandOf(group, fileBand) };
    }
    static compareGroups(a, b, category) {
      const severityOf = (group) => category.id === "security" ? SEVERITIES.indexOf(group.name) : 0;
      return Band.compareWorstFirst(a.band, b.band) || severityOf(a) - severityOf(b) || b.findings.length - a.findings.length || ViolationRanking.getRatio(b.findings[0]) - ViolationRanking.getRatio(a.findings[0]) || a.name.localeCompare(b.name);
    }
    static compareFindings(a, b) {
      return ViolationRanking.getRatio(b) - ViolationRanking.getRatio(a) || (a.line ?? 0) - (b.line ?? 0);
    }
    static getRatio(finding) {
      return finding.overLimitRatio ?? 0;
    }
  }

  // report-page/page/details-pane.mjs
  class DetailsPane {
    static mount(element, data, stateRepository) {
      const draw = (state) => element.replaceChildren(...DetailsPane.createContent(data, state, stateRepository));
      draw(stateRepository.get());
      stateRepository.subscribe(draw);
    }
    static createContent(data, state, stateRepository) {
      const root = FolderTree.build(data.files, state.scope, data.sourceRoot);
      const node = FolderTree.find(root, state.selected) ?? root;
      const ids = [...new Set([state.colourBy, state.hatchBy].filter(Boolean))];
      const files = FolderTree.listFiles(node);
      const view = { data, state, stateRepository };
      return [
        DetailsPane.createTitle(node),
        ...ids.flatMap((id) => DetailsPane.createCategory(data.categories.find((c) => c.id === id), node, files, view)),
        ...CoverageSection.create(node, data),
        ...SizeSection.create(node)
      ];
    }
    static createTitle(node) {
      if (FolderTree.isFolder(node))
        return Dom.create("h1", { text: node.path });
      return Dom.create("h1", { class: "path-head" }, [
        Dom.create("span", { text: node.path }),
        Dom.createCopyButton(node.path)
      ]);
    }
    static createCategory(category, node, files, view) {
      const cell = FolderTree.getCell(node, category, view.state.window);
      const ranked = cell.state ? [] : FileRanking.rank(files, category, view.state.window);
      const heading = Dom.create("h2", {
        class: `tint ${ranked[0]?.cell.band ?? "none"}`,
        text: `${category.label}: ${Dom.formatValue(cell)}`
      });
      if (cell.state === "notRun")
        return [heading, Dom.createNotRun(DetailsPane.getInput(category, view))];
      if (cell.state === "notInScope")
        return [heading, Dom.createNote(`${category.label} does not cover test files: not in scope.`)];
      const sections = ranked.flatMap((entry) => DetailsPane.createFileEntry(entry, category, view));
      return [heading, ...sections.length ? sections : [Dom.createNote("Nothing found.")]];
    }
    static getInput(category, view) {
      const key = category.windowed ? `${category.input}-${view.state.window}` : category.input;
      return view.data.inputs[key] ?? { step: key, outcome: "did not run", note: "" };
    }
    static createFileEntry({ file, cell, figures }, category, view) {
      const link = Dom.create("button", {
        class: "link",
        text: file.path,
        onclick: () => view.stateRepository.select(file.path, false)
      });
      const heading = Dom.create("h3", { class: `tint ${cell.band}` }, [
        link,
        ...DetailsPane.createFigures(figures)
      ]);
      if (category.id === "changes")
        return [heading];
      const findings = FolderTree.listFindings(file, category, view.state.window);
      const ranked = ViolationRanking.rank(findings, category, cell.band);
      return [heading, Dom.create("ul", {}, ranked.map(DetailsPane.createFindingItem))];
    }
    static createFigures(figures) {
      return figures.flatMap(({ text, band }, index) => [
        index === 0 ? " " : ", ",
        Dom.create("span", { class: `figure tint ${band}`, text })
      ]);
    }
    static createFindingItem({ finding: { line, group, title, message }, band }) {
      const span = (kind, text) => Dom.create("span", { class: `finding-${kind}`, text });
      const parts = [
        line === null ? null : span("line", String(line)),
        Dom.create("span", { class: `finding-group tint ${band}`, text: group }),
        title && title !== group ? span("title", title) : null,
        message
      ];
      return Dom.create("li", {}, parts.filter(Boolean));
    }
  }

  // report-page/page/treemap-layout.mjs
  var HEADER = 16;
  var PADDING = 2;

  class TreemapLayout {
    static layOut(folder, rect) {
      const children = [...folder.folders, ...folder.files].sort((a, b) => FolderTree.getSize(b) - FolderTree.getSize(a));
      const placed = TreemapLayout.squarify(children, TreemapLayout.getInnerRect(rect));
      return [
        { path: folder.path, isFolder: true, ...rect },
        ...placed.flatMap(({ node, box }) => FolderTree.isFolder(node) ? TreemapLayout.layOut(node, box) : [{ path: node.path, isFolder: false, ...box }])
      ];
    }
    static getInnerRect({ x, y, width, height }) {
      return {
        x: x + PADDING,
        y: y + HEADER,
        width: Math.max(0, width - 2 * PADDING),
        height: Math.max(0, height - HEADER - PADDING)
      };
    }
    static inset({ x, y, width, height }, by) {
      return { x: x + by, y: y + by, width: width - 2 * by, height: height - 2 * by };
    }
    static squarify(nodes, rect) {
      const total = nodes.reduce((sum, node) => sum + FolderTree.getSize(node), 0);
      const scale = total > 0 ? rect.width * rect.height / total : 0;
      const items = nodes.map((node) => ({ node, area: FolderTree.getSize(node) * scale }));
      if (scale === 0)
        return items.map(({ node }) => ({ node, box: { ...rect, height: 0 } }));
      const end = items.reduce(TreemapLayout.addToRow, { placed: [], rect, row: [] });
      return [...end.placed, ...TreemapLayout.placeRow(end.row, end.rect).placed];
    }
    static addToRow(state, item) {
      const side = Math.min(state.rect.width, state.rect.height);
      const worstNow = TreemapLayout.getWorst(state.row, side);
      if (state.row.length === 0 || TreemapLayout.getWorst([...state.row, item], side) <= worstNow)
        return { ...state, row: [...state.row, item] };
      const laid = TreemapLayout.placeRow(state.row, state.rect);
      return { placed: [...state.placed, ...laid.placed], rect: laid.rest, row: [item] };
    }
    static getWorst(row, side) {
      const sum = row.reduce((total, item) => total + item.area, 0);
      const areas = row.map((item) => item.area);
      const sideSquared = side * side;
      return Math.max(sideSquared * Math.max(...areas) / (sum * sum), sum * sum / (sideSquared * Math.min(...areas)));
    }
    static placeRow(row, rect) {
      const sum = row.reduce((total, item) => total + item.area, 0);
      const vertical = rect.width >= rect.height;
      const thickness = sum / (vertical ? rect.height : rect.width);
      const placed = row.map((item, index) => {
        const offset = row.slice(0, index).reduce((total, before) => total + before.area, 0) / thickness;
        const box = vertical ? { x: rect.x, y: rect.y + offset, width: thickness, height: item.area / thickness } : { x: rect.x + offset, y: rect.y, width: item.area / thickness, height: thickness };
        return { node: item.node, box };
      });
      const rest = vertical ? { ...rect, x: rect.x + thickness, width: rect.width - thickness } : { ...rect, y: rect.y + thickness, height: rect.height - thickness };
      return { placed, rest };
    }
  }

  // report-page/page/map-pane.mjs
  var MIN_LABEL = { width: 40, height: 14 };
  var CHAR_WIDTH = 6.5;
  var HEADER2 = 16;

  class MapPane {
    static mount(element, data, stateRepository) {
      const breadcrumb = Dom.create("div", { class: "breadcrumb" });
      const canvas = Dom.create("div", { class: "map-canvas" });
      element.append(breadcrumb, canvas);
      const draw = () => {
        const state = stateRepository.get();
        breadcrumb.replaceChildren(...MapPane.createBreadcrumb(state, stateRepository));
        canvas.replaceChildren(MapPane.createSvg(data, state, stateRepository, canvas.getBoundingClientRect()));
      };
      stateRepository.subscribe(draw);
      new ResizeObserver(draw).observe(canvas);
    }
    static createBreadcrumb(state, stateRepository) {
      const segments = state.zoom.split("/");
      return segments.flatMap((name, index) => {
        const path = segments.slice(0, index + 1).join("/");
        const button = Dom.create("button", {
          text: name,
          onclick: () => stateRepository.select(path, true)
        });
        return index === 0 ? [button] : [" / ", button];
      });
    }
    static createSvg(data, state, stateRepository, size) {
      const root = FolderTree.build(data.files, state.scope, data.sourceRoot);
      const zoomed = FolderTree.find(root, state.zoom) ?? root;
      const rect = { x: 0, y: 0, width: Math.floor(size.width), height: Math.floor(size.height) };
      const boxes = TreemapLayout.layOut(zoomed, rect);
      const view = { state, stateRepository, root, ...MapPane.findCategories(data, state) };
      return Dom.createSvg("svg", { width: rect.width, height: rect.height }, [
        MapPane.createPatterns(),
        ...boxes.flatMap((box) => MapPane.createBox(box, view)),
        ...MapPane.createSelection(boxes.find((box) => box.path === state.selected))
      ]);
    }
    static createSelection(box) {
      if (!box)
        return [];
      const inset = (by) => TreemapLayout.inset(MapPane.getShape(box), by);
      return [
        Dom.createSvg("rect", { ...inset(1.5), class: "selection" }),
        Dom.createSvg("rect", { ...inset(3.5), class: "selection-halo" })
      ];
    }
    static findCategories(data, state) {
      const find = (id) => data.categories.find((category) => category.id === id) ?? null;
      return { colour: find(state.colourBy), hatch: find(state.hatchBy) };
    }
    static createPatterns() {
      const line = (x2, y2) => Dom.createSvg("line", { class: "hatch-line", x1: 0, y1: 0, x2, y2 });
      const pattern = (id, step, lines) => {
        const props = { id, width: step, height: step, patternUnits: "userSpaceOnUse" };
        return Dom.createSvg("pattern", { ...props, patternTransform: "rotate(45)" }, lines);
      };
      return Dom.createSvg("defs", {}, [
        pattern("sparse", 8, [line(0, 8)]),
        pattern("dense", 4, [line(0, 4), line(4, 0)])
      ]);
    }
    static createBox(box, view) {
      const node = FolderTree.find(view.root, box.path);
      const cell = FolderTree.getCell(node, view.colour, view.state.window);
      const rect = (kind) => MapPane.createRect(box, cell, kind, view);
      if (box.isFolder)
        return [
          rect("frame"),
          MapPane.createFrameHead(box),
          ...MapPane.createLabel(box, `${node.name} ${Dom.formatValue(cell)}`, 12, "folder")
        ];
      return [
        rect(`box ${cell.band ?? "absent"}`),
        ...MapPane.createHatch(box, node, view),
        ...MapPane.createLabel(box, node.path.split("/").pop(), box.height / 2 + 4)
      ];
    }
    static createRect(box, cell, kind, view) {
      const text = `${box.path}
${view.colour.label}: ${Dom.formatValue(cell)}`;
      const props = {
        ...MapPane.getShape(box),
        class: kind,
        onclick: () => view.stateRepository.select(box.path, box.isFolder)
      };
      return Dom.createSvg("rect", props, [Dom.createSvg("title", { text })]);
    }
    static getShape({ x, y, width, height }) {
      return { x, y, width, height };
    }
    static createHatch(box, node, view) {
      if (!view.hatch)
        return [];
      const band = FolderTree.getCell(node, view.hatch, view.state.window).band;
      if (band !== "moderate" && band !== "high")
        return [];
      const fill = `url(#${band === "high" ? "dense" : "sparse"})`;
      return [Dom.createSvg("rect", { ...MapPane.getShape(box), fill, "pointer-events": "none" })];
    }
    static createFrameHead(box) {
      const height = Math.min(HEADER2, box.height);
      return Dom.createSvg("rect", { ...MapPane.getShape(box), height, class: "frame-head" });
    }
    static createLabel(box, text, baseline, kind = "file") {
      if (box.width < MIN_LABEL.width || box.height < MIN_LABEL.height)
        return [];
      const fits = Dom.truncate(text, Math.floor((box.width - 6) / CHAR_WIDTH));
      return [
        Dom.createSvg("text", {
          class: `map-label ${kind}`,
          x: box.x + 4,
          y: box.y + baseline,
          text: fits
        })
      ];
    }
  }

  // report-page/page/page-state-repository.mjs
  class PageStateRepository {
    constructor(initial) {
      this.state = initial;
      this.listenerFns = [];
    }
    get() {
      return this.state;
    }
    update(change) {
      this.state = { ...this.state, ...change };
      this.listenerFns.forEach((listenerFn) => listenerFn(this.state));
    }
    select(path, isFolder) {
      const segments = path.split("/");
      const opened = segments.slice(0, isFolder ? segments.length : -1).map((_, index) => segments.slice(0, index + 1).join("/"));
      const expanded = new Set([...this.state.expanded, ...opened]);
      this.update(isFolder ? { selected: path, zoom: path, expanded } : { selected: path, expanded });
    }
    toggleExpanded(path) {
      const expanded = new Set(this.state.expanded);
      if (!expanded.delete(path))
        expanded.add(path);
      this.update({ expanded });
    }
    subscribe(listenerFn) {
      this.listenerFns.push(listenerFn);
    }
  }

  // report-page/page/pane-dividers.mjs
  var MIN_PANE = 160;
  var DIVIDER = 6;

  class PaneDividers {
    static mount(element) {
      let widths = { tree: 0, details: 0 };
      element.querySelectorAll(".divider").forEach((divider, index) => {
        divider.addEventListener("pointerdown", (event) => {
          divider.setPointerCapture(event.pointerId);
          widths = PaneDividers.measure(element);
        });
        divider.addEventListener("pointermove", (event) => {
          if (!divider.hasPointerCapture(event.pointerId))
            return;
          widths = PaneDividers.resize(element.getBoundingClientRect(), widths, index, event.clientX);
          element.style.gridTemplateColumns = PaneDividers.buildColumns(widths);
        });
      });
    }
    static measure(element) {
      const [tree, , , , details] = [...element.children].map((child) => child.getBoundingClientRect().width);
      return { tree, details };
    }
    static resize(bounds, widths, index, clientX) {
      const room = bounds.width - 2 * DIVIDER - MIN_PANE;
      const clamp = (width, other) => Math.max(MIN_PANE, Math.min(width, room - other));
      if (index === 0)
        return { ...widths, tree: clamp(clientX - bounds.left, widths.details) };
      return { ...widths, details: clamp(bounds.right - clientX, widths.tree) };
    }
    static buildColumns({ tree, details }) {
      return `${tree}px ${DIVIDER}px minmax(${MIN_PANE}px, 1fr) ${DIVIDER}px ${details}px`;
    }
  }

  // report-page/page/status-line.mjs
  class StatusLine {
    static create(data) {
      const notRun = Object.values(data.inputs).filter((input) => !input.ran);
      const parts = notRun.map((input) => `${input.step} ${input.outcome}`);
      return Dom.create("span", { class: "status" }, [
        [`Generated ${data.generatedOn}`, ...StatusLine.describeChangeSet(data)].join(" · "),
        ...parts.length ? [Dom.create("span", { class: "not-run", text: ` · Did not run: ${parts.join(", ")}` })] : []
      ]);
    }
    static describeChangeSet({ changeSet }) {
      if (!changeSet)
        return [];
      const { baseRevision, mergeBase, fileCount } = changeSet;
      return [
        `Against ${baseRevision} at ${mergeBase.slice(0, 7)}, ${fileCount} file${fileCount === 1 ? "" : "s"}`
      ];
    }
  }

  // report-page/page/toolbar.mjs
  class Toolbar {
    static mount(element, data, stateRepository) {
      element.append(Dom.create("span", { class: "brand", text: "Code health" }), ...Toolbar.createChoices(data, stateRepository), Toolbar.createScope(data, stateRepository), StatusLine.create(data));
      const legend = document.getElementById("legend");
      const draw = (state) => {
        legend.replaceChildren(...Toolbar.createLegend(data, state));
        Toolbar.syncControls(element, state);
      };
      draw(stateRepository.get());
      stateRepository.subscribe(draw);
    }
    static syncControls(element, state) {
      const [colour, hatch, window2, scope] = element.querySelectorAll("select");
      colour.value = state.colourBy;
      hatch.value = state.hatchBy ?? "";
      window2.value = state.window;
      scope.value = state.scope;
    }
    static createChoices(data, stateRepository) {
      const state = stateRepository.get();
      const choose = (label, value, options, changeFn) => Dom.create("label", { text: `${label} ` }, [
        Toolbar.createSelect(value, options, (event) => stateRepository.update(changeFn(event.target.value)))
      ]);
      const categories = data.categories.map((category) => [category.id, category.label]);
      return [
        choose("Colour by", state.colourBy, categories, (colourBy) => ({ colourBy })),
        choose("Hatch by", "", [["", "None"], ...categories], (id) => ({ hatchBy: id || null })),
        choose("Window", state.window, Toolbar.listWindows(data), (window2) => ({ window: window2 }))
      ];
    }
    static createScope(data, stateRepository) {
      const options = [
        ["source", "Source files"],
        ["test", "Test files"],
        ["all", "All files"]
      ];
      const onchange = (event) => Toolbar.setScope(data, stateRepository, event.target.value);
      const select = Toolbar.createSelect(stateRepository.get().scope, options, onchange);
      return Dom.create("label", { text: "Report scope " }, [select]);
    }
    static createSelect(value, options, onchange) {
      const select = Dom.create("select", { onchange }, options.map(([id, label]) => Dom.create("option", { value: id, text: label })));
      select.value = value;
      return select;
    }
    static listWindows(data) {
      return data.windows.map((w) => [w.name, `${w.name}, since ${w.since}`]);
    }
    static setScope(data, stateRepository, scope) {
      const root = FolderTree.build(data.files, scope, data.sourceRoot);
      const { selected, zoom } = stateRepository.get();
      stateRepository.update({
        scope,
        selected: Toolbar.findNearest(root, selected),
        zoom: Toolbar.findNearest(root, zoom, true)
      });
    }
    static findNearest(root, path, folderOnly = false) {
      const node = FolderTree.find(root, path);
      if (node && (!folderOnly || FolderTree.isFolder(node)))
        return path;
      return path === root.path ? root.path : Toolbar.findNearest(root, path.split("/").slice(0, -1).join("/"), folderOnly);
    }
    static createLegend(data, state) {
      const swatch = (kind, label) => [Dom.create("span", { class: `swatch ${kind}` }), label];
      const colour = [
        Toolbar.describeCategory(data, "Colour", state.colourBy),
        Dom.create("span", {}, [
          ...swatch("none", "below"),
          ...swatch("moderate", "moderate"),
          ...swatch("high", "high")
        ])
      ];
      const hatchSwatches = [...swatch("sparse", "moderate"), ...swatch("dense", "high")];
      const hatch = state.hatchBy ? [
        Toolbar.describeCategory(data, "Hatch", state.hatchBy),
        Dom.create("span", {}, hatchSwatches)
      ] : [];
      return [...colour, ...hatch, ...Toolbar.describeScope(state.scope)];
    }
    static describeScope(scope) {
      if (scope !== "test")
        return [];
      return [Dom.create("span", { text: "Coverage does not cover test files: tests produce it." })];
    }
    static describeCategory(data, role, id) {
      const category = data.categories.find((entry) => entry.id === id);
      return Dom.create("span", {}, [`${role}: ${category.label}. ${category.legend}`]);
    }
  }

  // report-page/page/tree-pane.mjs
  class TreePane {
    static mount(element, data, stateRepository) {
      const draw = (state) => element.replaceChildren(...TreePane.createRows(data, state, stateRepository));
      draw(stateRepository.get());
      stateRepository.subscribe(draw);
    }
    static createRows(data, state, stateRepository) {
      const root = FolderTree.build(data.files, state.scope, data.sourceRoot);
      const category = data.categories.find((entry) => entry.id === state.colourBy);
      const view = { state, category, stateRepository };
      const sort = Dom.create("button", {
        class: "link",
        text: state.sortByValue ? "Sort by name" : "Sort by value",
        onclick: () => stateRepository.update({ sortByValue: !state.sortByValue })
      });
      const head = Dom.create("div", { class: "tree-head" }, [category.label, sort]);
      return [head, ...TreePane.createBranch(root, 0, view)];
    }
    static createBranch(node, depth, view) {
      const row = TreePane.createRow(node, depth, view);
      if (!FolderTree.isFolder(node) || !view.state.expanded.has(node.path))
        return [row];
      const children = TreePane.sortChildren([...node.folders, ...node.files], view);
      return [row, ...children.flatMap((child) => TreePane.createBranch(child, depth + 1, view))];
    }
    static sortChildren(children, view) {
      const valueOf = (node) => FolderTree.getCell(node, view.category, view.state.window).value ?? -1;
      const byName = (a, b) => Number(FolderTree.isFolder(b)) - Number(FolderTree.isFolder(a)) || a.path.localeCompare(b.path);
      if (!view.state.sortByValue)
        return children.sort(byName);
      return children.sort((a, b) => valueOf(b) - valueOf(a) || byName(a, b));
    }
    static createRow(node, depth, { state, category, stateRepository }) {
      const isFolder = FolderTree.isFolder(node);
      const cell = FolderTree.getCell(node, category, state.window);
      return Dom.create("div", {
        class: node.path === state.selected ? "row selected" : "row",
        style: `padding-left: ${8 + depth * 14}px`,
        title: node.path,
        onclick: () => stateRepository.select(node.path, isFolder)
      }, [
        TreePane.createArrow(node, state, stateRepository),
        Dom.create("span", { class: "name", text: node.path.split("/").pop() }),
        Dom.create("span", { class: `value ${cell.band ?? ""}`, text: Dom.formatValue(cell) })
      ]);
    }
    static createArrow(node, state, stateRepository) {
      if (!FolderTree.isFolder(node))
        return Dom.create("span", { class: "arrow" });
      const toggle = (event) => {
        event.stopPropagation();
        stateRepository.toggleExpanded(node.path);
      };
      const text = state.expanded.has(node.path) ? "▾" : "▸";
      return Dom.create("span", { class: "arrow", text, onclick: toggle });
    }
  }

  // report-page/page/url-state.mjs
  class UrlState {
    static mount(data, stateRepository) {
      let restoring = false;
      const restore = () => {
        restoring = true;
        UrlState.restore(UrlState.read(location.search, data), data, stateRepository);
        restoring = false;
      };
      stateRepository.subscribe((state) => {
        const search = `?${UrlState.write(state)}`;
        if (search === location.search)
          return;
        history[restoring ? "replaceState" : "pushState"](null, "", search);
      });
      window.addEventListener("popstate", restore);
      restore();
    }
    static read(search, data) {
      const params = new URLSearchParams(search);
      const categories = data.categories.map((category) => category.id);
      const windows = data.windows.map((window2) => window2.name);
      const pick = (key, allowed) => allowed.includes(params.get(key)) ? params.get(key) : undefined;
      const choices = {
        colourBy: pick("colourBy", categories),
        hatchBy: params.get("hatchBy") === "none" ? null : pick("hatchBy", categories),
        window: pick("window", windows),
        scope: pick("scope", Object.keys(SCOPES))
      };
      const defined = Object.entries(choices).filter(([, value]) => value !== undefined);
      return { choices: Object.fromEntries(defined), path: params.get("path") ?? data.sourceRoot };
    }
    static write(state) {
      const params = new URLSearchParams({
        path: state.selected,
        colourBy: state.colourBy,
        hatchBy: state.hatchBy ?? "none",
        window: state.window,
        scope: state.scope
      });
      return params.toString().replaceAll("%2F", "/");
    }
    static restore({ choices, path }, data, stateRepository) {
      const root = FolderTree.build(data.files, choices.scope ?? stateRepository.get().scope, data.sourceRoot);
      const selected = Toolbar.findNearest(root, path);
      const zoom = Toolbar.findNearest(root, selected, true);
      stateRepository.update({ ...choices, zoom });
      stateRepository.select(selected, selected === zoom);
    }
  }

  // report-page/page/main.mjs
  var data = JSON.parse(document.getElementById("report-data").textContent);
  var stateRepository = new PageStateRepository({
    colourBy: "complexity",
    hatchBy: null,
    window: "month",
    scope: "source",
    selected: data.sourceRoot,
    zoom: data.sourceRoot,
    sortByValue: false,
    expanded: new Set([data.sourceRoot])
  });
  UrlState.mount(data, stateRepository);
  var panes = [
    ["toolbar", Toolbar],
    ["tree", TreePane],
    ["map", MapPane],
    ["details", DetailsPane],
    ["panes", PaneDividers]
  ];
  panes.forEach(([id, pane]) => pane.mount(document.getElementById(id), data, stateRepository));
})();

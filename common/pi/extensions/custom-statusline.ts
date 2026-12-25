import { execFile } from "node:child_process";
import { homedir } from "node:os";
import { basename, relative, resolve, sep } from "node:path";
import type {
  ExtensionAPI,
  ExtensionContext,
  Theme,
} from "@earendil-works/pi-coding-agent";
import { truncateToWidth, visibleWidth } from "@earendil-works/pi-tui";

type Run = {
  started: number;
  ended?: number;
  outcome: "completed" | "error" | "aborted";
  calls: number;
  active: Map<string, string>;
};

function formatTokens(count: number): string {
  if (count < 1_000) return String(count);
  if (count < 10_000) return `${(count / 1_000).toFixed(1)}k`;
  if (count < 1_000_000) return `${Math.round(count / 1_000)}k`;
  if (count < 10_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  return `${Math.round(count / 1_000_000)}M`;
}

function formatDirectory(cwd: string): string {
  const home = resolve(homedir());
  const directory = resolve(cwd);
  const fromHome = relative(home, directory);
  const insideHome =
    fromHome === "" || (fromHome !== ".." && !fromHome.startsWith(`..${sep}`));

  if (!insideHome) return cwd;
  return fromHome === "" ? "~" : `~${sep}${fromHome}`;
}

function duration(run: Run): string {
  const seconds = Math.floor(
    ((run.ended ?? performance.now()) - run.started) / 1000,
  );
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const parts = [];
  if (hours) parts.push(`${hours}h`);
  if (minutes) parts.push(`${minutes % 60}m`);
  parts.push(`${seconds % 60}s`);
  return parts.join("");
}

function runTime(run: Run, theme: Theme): string {
  const time = duration(run);
  if (run.ended === undefined) return theme.fg("warning", `● ${time}`);
  if (run.outcome === "aborted") return theme.fg("warning", `■ ${time}`);
  if (run.outcome === "error") return theme.fg("error", `✗ ${time}`);
  return theme.fg("success", `✓ ${time}`);
}

function contextText(
  usage: ReturnType<ExtensionContext["getContextUsage"]>,
  theme: Theme,
) {
  const label = theme.fg("dim", "ctx ");
  if (usage?.tokens == null || usage.percent == null) {
    return { full: `${label}?`, short: `${label}?` };
  }
  const percent = Math.round(usage.percent);
  const color = percent >= 80 ? "error" : percent >= 60 ? "warning" : "success";
  const filled = Math.min(10, Math.max(0, Math.round(percent / 10)));
  const bar =
    theme.fg(color, "█".repeat(filled)) +
    theme.fg("dim", "░".repeat(10 - filled));
  const value = theme.fg(color, `${percent}%`);
  const free = formatTokens(Math.max(0, usage.contextWindow - usage.tokens));
  return {
    full: `${label}${bar} ${value}` + theme.fg("dim", ` · ${free} free`),
    short: label + value,
  };
}

// Try progressively smaller layouts before truncating either side.
function row(width: number, ...layouts: [string, string][]): string {
  for (const [left, right] of layouts) {
    const gap = width - visibleWidth(left) - visibleWidth(right);
    if (gap >= 2) return right ? left + " ".repeat(gap) + right : left;
  }
  const [left, right] = layouts[layouts.length - 1];
  if (!right || width < 4) return truncateToWidth(left, width, "…");
  const end = truncateToWidth(right, Math.ceil(width / 2), "…");
  const room = width - visibleWidth(end);
  const start = truncateToWidth(left, room - 1, "…");
  return start + " ".repeat(room - visibleWidth(start)) + end;
}

function diffText(stats: string, theme: Theme): string {
  // git diff --shortstat omits zero insertions/deletions and includes binary files.
  const files = stats.match(/(\d+) files? changed/)?.[1];
  if (!files) return "";
  const added = stats.match(/(\d+) insertion/)?.[1] ?? "0";
  const deleted = stats.match(/(\d+) deletion/)?.[1] ?? "0";
  return (
    `  ${theme.fg("success", `+${added}`)} ${theme.fg("error", `-${deleted}`)}` +
    theme.fg("dim", ` · ${files} file${files === "1" ? "" : "s"}`)
  );
}

export default function (pi: ExtensionAPI) {
  let run: Run | undefined;
  let timer: ReturnType<typeof setInterval> | undefined;
  let redraw: (() => void) | undefined;
  let refreshDiff: (() => void) | undefined;

  pi.on("agent_start", () => {
    // Retries and queued continuations can start again before Pi settles.
    if (!redraw || (run && run.ended === undefined)) return;
    run = {
      started: performance.now(),
      outcome: "completed",
      calls: 0,
      active: new Map(),
    };
    timer = setInterval(redraw, 1000);
    redraw();
    refreshDiff?.();
  });

  pi.on("tool_execution_start", ({ toolCallId, toolName }) => {
    if (!run || run.ended !== undefined) return;
    run.calls++;
    run.active.set(toolCallId, toolName);
    redraw?.();
  });

  pi.on("tool_execution_end", ({ toolCallId }) => {
    if (run?.active.delete(toolCallId)) redraw?.();
  });

  pi.on("agent_before_settle", ({ outcome }) => {
    if (run) run.outcome = outcome;
  });

  pi.on("agent_settled", ({ aborted }) => {
    if (!run || run.ended !== undefined) return;
    clearInterval(timer);
    run.ended = performance.now();
    if (aborted) run.outcome = "aborted";
    run.active.clear();
    redraw?.();
    refreshDiff?.();
  });

  pi.on("session_shutdown", () => clearInterval(timer));

  pi.on("session_start", (_event, ctx) => {
    if (ctx.mode !== "tui") return;
    ctx.ui.setFooter((tui, theme, footerData) => {
      redraw = () => tui.requestRender();
      const directory = formatDirectory(ctx.cwd);
      let prNumber: number | undefined;
      let stats = "";
      let lookupGeneration = 0;
      let diffGeneration = 0;

      refreshDiff = () => {
        const generation = ++diffGeneration;
        execFile(
          "git",
          [
            "diff",
            "--shortstat",
            "--no-ext-diff",
            "--no-textconv",
            "HEAD",
            "--",
          ],
          { cwd: ctx.cwd, timeout: 5000, env: { ...process.env, LC_ALL: "C" } },
          (error, stdout) => {
            if (generation !== diffGeneration) return;
            stats = error ? "" : stdout;
            tui.requestRender();
          },
        );
      };

      const refreshBranch = () => {
        const generation = ++lookupGeneration;
        prNumber = undefined;
        stats = "";
        refreshDiff?.();
        tui.requestRender();
        if (!footerData.getGitBranch()) return;
        execFile(
          "gh",
          ["pr", "view", "--json", "number", "--jq", ".number"],
          { cwd: ctx.cwd, timeout: 5000 },
          (error, stdout) => {
            if (generation !== lookupGeneration) return;
            const parsed = Number.parseInt(stdout.trim(), 10);
            prNumber = !error && Number.isFinite(parsed) ? parsed : undefined;
            tui.requestRender();
          },
        );
      };
      const unsubscribe = footerData.onBranchChange(refreshBranch);
      refreshBranch();

      // Context estimation walks the session. Don't repeat it on every spinner frame.
      let leaf: string | null | undefined;
      let model: typeof ctx.model;
      let usage: ReturnType<typeof ctx.getContextUsage>;

      return {
        dispose() {
          clearInterval(timer);
          run = undefined;
          redraw = undefined;
          refreshDiff = undefined;
          lookupGeneration++;
          diffGeneration++;
          unsubscribe();
        },
        invalidate() {
          leaf = undefined;
        },
        render(width: number): string[] {
          const currentLeaf = ctx.sessionManager.getLeafId();
          if (currentLeaf !== leaf || model !== ctx.model) {
            leaf = currentLeaf;
            model = ctx.model;
            usage = ctx.getContextUsage();
          }
          const branch = footerData.getGitBranch();
          const pr = prNumber ? ` #${prNumber}` : "";
          const git = branch ? theme.fg("accent", ` (${branch}${pr})`) : "";
          const path = theme.fg("dim", directory) + git;
          const compact =
            theme.fg("dim", basename(directory) || directory) + git;
          const diff = diffText(stats, theme);
          const reasoning = model?.reasoning
            ? ` · ${ctx.thinkingLevel ?? "off"}`
            : "";
          const modelText = theme.fg(
            "muted",
            (model?.id ?? "no model") + reasoning,
          );

          const context = contextText(usage, theme);
          const time = run ? runTime(run, theme) : "";
          const count = run
            ? `${run.calls} tool${run.calls === 1 ? "" : "s"}`
            : "";
          const agents = footerData.getExtensionStatuses().get("subagents");
          const tool = run?.active.values().next().value;
          const join = (...parts: (string | undefined)[]) =>
            parts.filter(Boolean).join(theme.fg("dim", " · "));
          const activity = join(time, count, agents, tool);

          return [
            row(
              width,
              [path + diff, modelText],
              [compact + diff, modelText],
              [path, modelText],
              [compact, modelText],
            ),
            row(
              width,
              [context.full, activity],
              [context.short, activity],
              [context.short, join(time, count)],
              [context.short, time],
            ),
          ];
        },
      };
    });
  });
}

/* ==========================================================================
   v2.6.29 - Global Gradis Actions, Goal Semantics & Adaptive Optimality
   ========================================================================== */
(function (global) {
  "use strict";

  function countNodes(blocks) {
    let n = 0;
    (blocks || []).forEach(b => {
      n++;
      if (b.kind === "ctrl") {
        if (Array.isArray(b.children)) n += countNodes(b.children);
        if (Array.isArray(b.elseChildren)) n += countNodes(b.elseChildren);
      }
    });
    return n;
  }

  function hasCtrl(blocks, kind) {
    return (blocks || []).some(b => {
      if (b.kind !== "ctrl") return false;
      const nonEmpty = (b.children && b.children.length > 0) || (b.elseChildren && b.elseChildren.length > 0);
      if (b.ctrl === kind && nonEmpty) return true;
      return hasCtrl(b.children, kind) || hasCtrl(b.elseChildren, kind);
    });
  }

  function flattenActs(blocks) {
    const out = [];
    (blocks || []).forEach(b => {
      if (b.kind === "act") out.push(b.id);
      else if (b.kind === "ctrl") {
        if (Array.isArray(b.children)) out.push(...flattenActs(b.children));
        if (Array.isArray(b.elseChildren)) out.push(...flattenActs(b.elseChildren));
      }
    });
    return out;
  }

  function hasCancelingTurns(blocks) {
    const acts = flattenActs(blocks);
    for (let i = 0; i < acts.length - 1; i++) {
      const a = acts[i], b = acts[i + 1];
      if ((a === "turn_l" && b === "turn_r") || (a === "turn_r" && b === "turn_l")) return true;
      if ((a === "move_f" && b === "move_b") || (a === "move_b" && b === "move_f")) return true;
    }
    return false;
  }

  function countRepeatedRuns(blocks) {
    if (!Array.isArray(blocks) || blocks.length < 2) return 0;
    const sigs = blocks.map(b => b.kind === "act" ? `act:${b.id}` : `ctrl:${b.ctrl}:${b.times || ""}:${b.cond || ""}`);
    let maxRun = 1;
    for (let patLen = 1; patLen <= 3; patLen++) {
      if (sigs.length < patLen * 2) continue;
      for (let i = 0; i <= sigs.length - patLen * 2; i++) {
        const pat = sigs.slice(i, i + patLen).join("|");
        let reps = 1;
        while (i + (reps + 1) * patLen <= sigs.length && sigs.slice(i + reps * patLen, i + (reps + 1) * patLen).join("|") === pat) {
          reps++;
        }
        if (reps > maxRun) maxRun = reps;
      }
    }
    return maxRun;
  }

  function resolveGoalMode(p, cObj) {
    if (cObj && cObj.goalMode) return cObj.goalMode;
    if (p && p.goalMode) return p.goalMode;
    if (cObj && cObj.reachGoal != null) return cObj.reachGoal ? "arrive" : "deliver";
    if (p && p.reachGoal != null) return p.reachGoal ? "arrive" : "deliver";
    return "deliver";
  }

  function evaluateOptimality(p, blocks, allCasesOk) {
    const totalBlocks = countNodes(blocks);
    const optBlocks = Number(p && p.optimalBlocks) || totalBlocks;
    const optStruct = (p && p.optimalStruct) || null;
    const usedOptStruct = !optStruct || hasCtrl(blocks, optStruct);
    const cancelTurns = hasCancelingTurns(blocks);
    const repRun = countRepeatedRuns(blocks);

    if (!allCasesOk) {
      return {
        totalBlocks,
        optBlocks,
        optStruct,
        usedOptStruct,
        optPct: 0,
        headline: "Needs work on test cases",
        why: "At least one scenario did not complete cleanly.",
        cta: "Fix the failing scenario shown in the scorecard above, then run again."
      };
    }

    let rawPct = totalBlocks <= optBlocks ? 100 : Math.round((optBlocks / Math.max(1, totalBlocks)) * 100);
    if (!usedOptStruct) rawPct = Math.min(rawPct, 60);
    const optPct = Math.max(20, Math.min(100, rawPct));
    const diff = Math.max(0, totalBlocks - optBlocks);

    if (optPct >= 100) {
      return {
        totalBlocks,
        optBlocks,
        optStruct,
        usedOptStruct,
        optPct: 100,
        headline: "100% Correct · Cleanest Approach",
        why: (p && p.optimalNote) || `All scenarios passed in ${totalBlocks} block${totalBlocks === 1 ? "" : "s"}${optStruct ? ` using \`${optStruct}\`` : ""} — zero wasted steps.`,
        cta: ""
      };
    }

    let headline = optPct >= 75
      ? "100% Correct · Nearly Optimal"
      : optPct >= 50
        ? "100% Correct · Not Optimized Yet"
        : "100% Correct · Solved the Long Way";

    const reasons = [];
    if (totalBlocks > optBlocks) {
      reasons.push(`used **${totalBlocks} blocks** instead of the **${optBlocks}-block** best approach (${optBlocks}/${totalBlocks} = ${Math.round((optBlocks / Math.max(1, totalBlocks)) * 100)}%)`);
    }
    if (!usedOptStruct && optStruct) {
      reasons.push(`capped at **60%** because you did not use a **\`${optStruct}\`** block`);
    }
    if (repRun >= 2) {
      reasons.push(`repeated the same pattern **${repRun}× by hand**`);
    }
    if (cancelTurns) {
      reasons.push("included opposite moves/turns that cancel each other out");
    }

    const why = reasons.length
      ? `All test cases passed, so your logic is valid — but optimality is **${optPct}%** because you ${reasons.join(" and ")}.`
      : `All test cases passed, but optimality is **${optPct}%**.`;

    const cta = (p && p.optimizeHint) || (optStruct
      ? `Tap **OPTIMIZE** and fold repeated steps inside **\`${optStruct}\`** to reach 100%.`
      : `Tap **OPTIMIZE** and trim ${diff || 1} extra block${diff === 1 ? "" : "s"} to reach 100%.`);

    return {
      totalBlocks,
      optBlocks,
      optStruct,
      usedOptStruct,
      optPct,
      headline,
      why,
      cta
    };
  }

  global.GradisActions = {
    countNodes,
    hasCtrl,
    hasCancelingTurns,
    countRepeatedRuns,
    resolveGoalMode,
    evaluateOptimality
  };
})(window);

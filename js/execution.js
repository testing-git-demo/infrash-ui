/* InfraSH Execution Simulator & Real-Time Log Engine */

class ExecutionEngine {
  constructor() {
    this.isRunning = false;
    this.timerInterval = null;
    this.elapsedSeconds = 0;
    this.executionSteps = [];
    this.currentStepIdx = 0;

    this.logsContainer = document.getElementById("drawer-logs-stream");
    this.executionContainer = document.getElementById("drawer-execution-view");
    this.statusTag = document.getElementById("studio-status-tag");
    this.runBtn = document.getElementById("studio-run-btn");
    this.testRunBtn = document.getElementById("studio-test-run-btn");

    this.init();
  }

  init() {
    if (this.runBtn) {
      this.runBtn.addEventListener("click", () => {
        if (!this.isRunning) {
          this.startExecution(false); // standard success run
        }
      });
    }

    if (this.testRunBtn) {
      this.testRunBtn.addEventListener("click", () => {
        if (!this.isRunning) {
          this.startExecution(true); // simulate failure & rollback path
        }
      });
    }
  }

  startExecution(simulateFailure = false) {
    if (this.isRunning) return;
    this.isRunning = true;
    this.elapsedSeconds = 0;

    // Reset node states
    store.resetNodeStatuses();
    this.clearLogs();

    // Auto-open bottom drawer to execution / logs
    const drawer = document.getElementById("bottom-drawer");
    if (drawer) drawer.classList.remove("collapsed");

    // Activate logs or execution tab
    const logTab = document.querySelector('[data-drawer-tab="execution"]');
    if (logTab) logTab.click();

    if (this.runBtn) {
      this.runBtn.disabled = true;
      this.runBtn.innerHTML = `<span>⚙</span> Running...`;
    }

    if (this.statusTag) {
      this.statusTag.className = "status-tag running";
      this.statusTag.innerHTML = `<span>●</span> RUNNING (00:00)`;
    }

    // Start timer
    this.timerInterval = setInterval(() => {
      this.elapsedSeconds++;
      const mins = String(Math.floor(this.elapsedSeconds / 60)).padStart(2, "0");
      const secs = String(this.elapsedSeconds % 60).padStart(2, "0");
      if (this.statusTag) {
        this.statusTag.innerHTML = `<span>●</span> RUNNING (${mins}:${secs})`;
      }
    }, 1000);

    this.log("INFO", "ORCHESTRATOR", `Initiated pipeline run for workflow: ${store.currentWorkflow.name}`);
    this.log("INFO", "CONTEXT", `Loaded environment [${store.getActiveProject().activeEnvironment}] on context [${store.getActiveProject().activeContext}]`);

    // Define execution sequence
    const nodes = store.currentWorkflow.nodes;
    this.executionSteps = [
      { nodeId: "node-1", delay: 1000, log: "Trigger event: commit 8a4f92d verified on main branch" },
      { nodeId: "node-2", delay: 1800, log: "Running unit test matrix (48/48 suites passing, coverage: 88.4%)" },
      { nodeId: "node-3", delay: 1600, log: "Security scan complete: 0 vulnerabilities found in dependency graph" },
      { nodeId: "node-4", delay: 2400, log: "Docker build: org/infra-api:v2.4.1 created (layers 1-6 cached)" },
      { nodeId: "node-5", delay: 2000, log: "K8s rollout started: 8 pods updating in production namespace" },
      { nodeId: "node-6", delay: 1000, log: "Notification webhook dispatched to Slack #ops-deployments" },
      { nodeId: "node-7", delay: 1400, log: "Network probe: GET https://api.infra.internal/health -> 200 OK (42ms)" },
      { nodeId: "node-8", delay: 1000, log: "Condition met: deployment verified healthy. Pipeline completed." }
    ];

    if (simulateFailure) {
      // Intentionally fail at step 5 (K8s deploy) to demonstrate error & rollback path
      this.executionSteps[4] = {
        nodeId: "node-5",
        delay: 2000,
        fail: true,
        log: "ERROR: CrashLoopBackOff detected on pod/infra-api-7b8f9. Memory limit exceeded (OOMKilled)."
      };
      this.executionSteps[5] = {
        nodeId: "node-8",
        delay: 1500,
        log: "Executing rollback path: Reverting cluster state to replica v2.4.0."
      };
      this.executionSteps = this.executionSteps.slice(0, 6);
    }

    this.currentStepIdx = 0;
    this.executeNextStep();
  }

  executeNextStep() {
    if (this.currentStepIdx >= this.executionSteps.length) {
      this.finishExecution(true);
      return;
    }

    const step = this.executionSteps[this.currentStepIdx];
    const node = store.currentWorkflow.nodes.find(n => n.id === step.nodeId);

    if (node) {
      node.status = "running";
      store.emit("workflow:updated", store.currentWorkflow);
      this.log("EXEC", node.title.toUpperCase(), `Starting stage...`);
      this.renderExecutionTimeline();

      setTimeout(() => {
        if (step.fail) {
          node.status = "failed";
          this.log("ERROR", node.title.toUpperCase(), step.log);
          store.emit("workflow:updated", store.currentWorkflow);
          this.renderExecutionTimeline();
          this.finishExecution(false);
        } else {
          node.status = "success";
          this.log("SUCCESS", node.title.toUpperCase(), step.log);
          store.emit("workflow:updated", store.currentWorkflow);
          this.renderExecutionTimeline();

          this.currentStepIdx++;
          this.executeNextStep();
        }
      }, step.delay);
    } else {
      this.currentStepIdx++;
      this.executeNextStep();
    }
  }

  finishExecution(isSuccess) {
    this.isRunning = false;
    clearInterval(this.timerInterval);

    if (this.runBtn) {
      this.runBtn.disabled = false;
      this.runBtn.innerHTML = `<span>▶</span> Run Workflow`;
    }

    const durationStr = `${this.elapsedSeconds}s`;

    if (isSuccess) {
      if (this.statusTag) {
        this.statusTag.className = "status-tag success";
        this.statusTag.innerHTML = `<span>✓</span> SUCCESS (${durationStr})`;
      }
      this.log("SUCCESS", "ORCHESTRATOR", `Pipeline finished successfully in ${durationStr}`);
    } else {
      if (this.statusTag) {
        this.statusTag.className = "status-tag failed";
        this.statusTag.innerHTML = `<span>✕</span> FAILED (${durationStr})`;
      }
      this.log("ERROR", "ORCHESTRATOR", `Pipeline halted on error after ${durationStr}`);
    }

    // Add record to execution history
    const newRunId = `#${105 + INFRASH_DATA.executionHistory.length}`;
    INFRASH_DATA.executionHistory.unshift({
      runId: newRunId,
      workflowName: store.currentWorkflow.name,
      trigger: "Manual Operator",
      status: isSuccess ? "success" : "failed",
      duration: durationStr,
      startedAt: "Just now",
      author: "operator"
    });

    this.renderExecutionTimeline();
  }

  log(level, source, text) {
    if (!this.logsContainer) return;
    const timeStr = new Date().toTimeString().split(" ")[0];

    const logEl = document.createElement("div");
    logEl.className = `log-entry ${level === "ERROR" ? "error" : (level === "SUCCESS" ? "success" : "")}`;
    logEl.innerHTML = `
      <span class="log-time">[${timeStr}]</span>
      <span class="log-source">[${source}]</span>
      <span class="log-text">${this.escapeHtml(text)}</span>
    `;

    this.logsContainer.appendChild(logEl);
    this.logsContainer.scrollTop = this.logsContainer.scrollHeight;
  }

  clearLogs() {
    if (this.logsContainer) {
      this.logsContainer.innerHTML = "";
    }
  }

  renderExecutionTimeline() {
    if (!this.executionContainer) return;

    let html = `
      <div style="padding: 12px; display: flex; flex-direction: column; gap: 8px; width: 100%; overflow-y: auto;">
        <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.5px;">
          Live Execution Stages (${this.currentStepIdx}/${this.executionSteps.length || store.currentWorkflow.nodes.length})
        </div>
        <div style="display: flex; flex-direction: column; gap: 4px;">
    `;

    store.currentWorkflow.nodes.forEach(node => {
      const isDone = node.status === "success";
      const isRunning = node.status === "running";
      const isFailed = node.status === "failed";

      let statusBadge = `<span class="badge badge-neutral">PENDING</span>`;
      if (isRunning) statusBadge = `<span class="badge badge-running">RUNNING</span>`;
      if (isDone) statusBadge = `<span class="badge badge-success">✓ COMPLETED</span>`;
      if (isFailed) statusBadge = `<span class="badge badge-failed">✕ FAILED</span>`;

      html += `
        <div style="display: flex; align-items: center; justify-content: space-between; padding: 6px 10px; background-color: var(--bg-surface-2); border: 1px solid var(--border-subtle); border-radius: var(--radius-sm);">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-family: var(--font-mono); font-size: 10px; color: var(--text-muted);">${node.id}</span>
            <span style="font-weight: 600; font-size: var(--text-xs);">${this.escapeHtml(node.title)}</span>
            <span style="font-size: 10px; color: var(--text-muted);">${this.escapeHtml(node.category)}</span>
          </div>
          <div>${statusBadge}</div>
        </div>
      `;
    });

    html += `</div></div>`;
    this.executionContainer.innerHTML = html;
  }

  escapeHtml(str) {
    if (!str) return "";
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
}

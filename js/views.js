/* InfraSH Multi-View Renderers (Technical Workstation Views) */

class ViewManager {
  constructor() {
    this.containerMap = {
      "home": document.getElementById("view-home"),
      "projects": document.getElementById("view-projects"),
      "project-dash": document.getElementById("view-project-dash"),
      "workflows": document.getElementById("view-workflows"),
      "studio": document.getElementById("view-studio"),
      "history": document.getElementById("view-history"),
      "plugins": document.getElementById("view-plugins"),
      "contexts": document.getElementById("view-contexts"),
      "scheduler": document.getElementById("view-scheduler"),
      "environments": document.getElementById("view-environments"),
      "terminal": document.getElementById("view-terminal"),
      "settings": document.getElementById("view-settings")
    };

    this.init();
  }

  init() {
    store.subscribe("view:changed", (viewName) => {
      this.switchView(viewName);
    });

    store.subscribe("project:changed", () => {
      this.renderHome();
      this.renderProjectDash();
      this.renderWorkflows();
    });

    // Initial render of static views
    this.renderAll();
  }

  switchView(viewName) {
    Object.entries(this.containerMap).forEach(([name, el]) => {
      if (!el) return;
      if (name === viewName) {
        el.classList.add("active");
      } else {
        el.classList.remove("active");
      }
    });

    // Update sidebar navigation active states
    document.querySelectorAll(".sidebar-item").forEach(item => {
      if (item.dataset.view === viewName) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });

    // Refresh view contents on display
    if (viewName === "home") this.renderHome();
    if (viewName === "projects") this.renderProjects();
    if (viewName === "project-dash") this.renderProjectDash();
    if (viewName === "workflows") this.renderWorkflows();
    if (viewName === "history") this.renderHistory();
    if (viewName === "plugins") this.renderPlugins();
    if (viewName === "contexts") this.renderContexts();
    if (viewName === "scheduler") this.renderScheduler();
    if (viewName === "environments") this.renderEnvironments();
  }

  renderAll() {
    this.renderHome();
    this.renderProjects();
    this.renderProjectDash();
    this.renderWorkflows();
    this.renderHistory();
    this.renderPlugins();
    this.renderContexts();
    this.renderScheduler();
    this.renderEnvironments();
    this.renderSettings();
  }

  // 1. Home / Command Center
  renderHome() {
    const el = this.containerMap["home"];
    if (!el) return;
    const proj = store.getActiveProject();

    el.innerHTML = `
      <div style="padding: 24px; max-width: 1200px; width: 100%; margin: 0 auto; display: flex; flex-direction: column; gap: 20px;">
        
        <!-- Header & System Status -->
        <div style="display: flex; align-items: flex-start; justify-content: space-between; border-bottom: 1px solid var(--border-default); padding-bottom: 16px;">
          <div>
            <div style="font-size: var(--text-xl); font-weight: 700; color: var(--text-primary); margin-bottom: 4px;">
              Command Center
            </div>
            <div style="font-size: var(--text-xs); color: var(--text-secondary);">
              InfraSH Workstation Core • Active Project: <strong style="color: var(--text-primary);">${proj.name}</strong> (${proj.path})
            </div>
          </div>
          <div style="display: flex; gap: 8px;">
            <button class="btn btn-secondary" onclick="store.setView('terminal')"><span>>_</span> Open Terminal</button>
            <button class="btn btn-primary" onclick="store.setView('studio')"><span>⚙</span> Open Workflow Studio</button>
          </div>
        </div>

        <!-- Metric Strip (Dense Technical Sizing) -->
        <div class="metric-strip">
          <div class="metric-tile">
            <span class="metric-tile-label">Engine State</span>
            <span class="metric-tile-value" style="color: var(--state-success); display: flex; align-items: center; gap: 6px;">
              <span style="width: 8px; height: 8px; border-radius: 50%; background: var(--state-success);"></span> READY
            </span>
            <span class="metric-tile-subtext">Daemon v2.0 • 4 workers active</span>
          </div>
          <div class="metric-tile">
            <span class="metric-tile-label">Total Workflows</span>
            <span class="metric-tile-value">${proj.workflowsCount}</span>
            <span class="metric-tile-subtext">${proj.activeEnvironment.toUpperCase()} environment</span>
          </div>
          <div class="metric-tile">
            <span class="metric-tile-label">Success Rate</span>
            <span class="metric-tile-value" style="color: #34d399;">${proj.successRate}</span>
            <span class="metric-tile-subtext">${proj.totalRuns} total historical runs</span>
          </div>
          <div class="metric-tile">
            <span class="metric-tile-label">Avg Pipeline Duration</span>
            <span class="metric-tile-value">${proj.avgDuration}</span>
            <span class="metric-tile-subtext">P95 latency: 54.2s</span>
          </div>
        </div>

        <!-- Recent Executions Table -->
        <div class="panel">
          <div class="panel-header">
            <span class="panel-title">Active & Recent Workflow Executions</span>
            <button class="btn btn-secondary btn-sm" onclick="store.setView('history')">View Full History →</button>
          </div>
          <div class="table-container" style="border: none;">
            <table class="tech-table">
              <thead>
                <tr>
                  <th>Run ID</th>
                  <th>Workflow Name</th>
                  <th>Trigger</th>
                  <th>Status</th>
                  <th>Duration</th>
                  <th>Started At</th>
                  <th>Operator</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${INFRASH_DATA.executionHistory.slice(0, 5).map(h => `
                  <tr class="row-clickable" onclick="store.setView('studio')">
                    <td class="font-mono" style="font-weight: 600;">${h.runId}</td>
                    <td style="font-weight: 500;">${h.workflowName}</td>
                    <td style="color: var(--text-muted);">${h.trigger}</td>
                    <td>
                      <span class="badge badge-${h.status === 'success' ? 'success' : 'failed'}">
                        ${h.status === 'success' ? '✓ SUCCESS' : '✕ FAILED'}
                      </span>
                    </td>
                    <td class="font-mono">${h.duration}</td>
                    <td style="color: var(--text-muted);">${h.startedAt}</td>
                    <td style="color: var(--text-secondary);">${h.author}</td>
                    <td><button class="btn btn-secondary btn-sm" onclick="event.stopPropagation(); store.setView('studio');">Inspect</button></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Two Column Technical Layout: Upcoming Schedules & Recent Activity -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div class="panel">
            <div class="panel-header">
              <span class="panel-title">Upcoming Scheduled Jobs</span>
              <button class="btn btn-secondary btn-sm" onclick="store.setView('scheduler')">Scheduler →</button>
            </div>
            <div class="panel-body" style="padding: 0;">
              <table class="tech-table">
                <thead>
                  <tr><th>Workflow</th><th>Recurrence</th><th>Next Run</th></tr>
                </thead>
                <tbody>
                  ${INFRASH_DATA.schedules.slice(0, 3).map(s => `
                    <tr>
                      <td style="font-weight: 500;">${s.workflow}</td>
                      <td class="font-mono" style="color: var(--text-muted);">${s.recurrence}</td>
                      <td class="font-mono" style="color: var(--text-secondary);">${s.nextRun}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>

          <div class="panel">
            <div class="panel-header">
              <span class="panel-title">Recent Activity Audit Log</span>
            </div>
            <div class="panel-body" style="display: flex; flex-direction: column; gap: 8px; font-size: var(--text-xs);">
              <div style="display: flex; justify-content: space-between; border-bottom: 1px solid var(--border-subtle); padding-bottom: 6px;">
                <span><strong>Git Push</strong> deployed build to production</span>
                <span style="color: var(--text-muted); font-family: var(--font-mono);">19:04:12</span>
              </div>
              <div style="display: flex; justify-content: space-between; border-bottom: 1px solid var(--border-subtle); padding-bottom: 6px;">
                <span><strong>DockerSH</strong> pruned 4 dangling intermediate image layers</span>
                <span style="color: var(--text-muted); font-family: var(--font-mono);">18:30:00</span>
              </div>
              <div style="display: flex; justify-content: space-between; border-bottom: 1px solid var(--border-subtle); padding-bottom: 6px;">
                <span><strong>NetSH</strong> verified health check 200 OK for api.infra.internal</span>
                <span style="color: var(--text-muted); font-family: var(--font-mono);">18:01:29</span>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span><strong>Security Agent</strong> completed scheduled nightly audit</span>
                <span style="color: var(--text-muted); font-family: var(--font-mono);">Yesterday</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    `;
  }

  // 2. Project Manager
  renderProjects() {
    const el = this.containerMap["projects"];
    if (!el) return;

    el.innerHTML = `
      <div style="padding: 24px; max-width: 1200px; width: 100%; margin: 0 auto; display: flex; flex-direction: column; gap: 16px;">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <div>
            <div style="font-size: var(--text-xl); font-weight: 700; color: var(--text-primary);">Project Manager</div>
            <div style="font-size: var(--text-xs); color: var(--text-secondary);">Manage multi-environment technical workspaces from one unified workstation.</div>
          </div>
          <button class="btn btn-primary" onclick="alert('Creating new technical project workspace...');"><span>+</span> New Project</button>
        </div>

        <div class="table-container">
          <table class="tech-table">
            <thead>
              <tr>
                <th>Project Name</th>
                <th>Workspace Path</th>
                <th>VCS Branch</th>
                <th>Active Env</th>
                <th>Context</th>
                <th>Workflows</th>
                <th>Plugins</th>
                <th>Status</th>
                <th>Switch</th>
              </tr>
            </thead>
            <tbody>
              ${INFRASH_DATA.projects.map(p => {
                const isActive = p.id === store.activeProjectId;
                return `
                  <tr style="${isActive ? 'background-color: var(--bg-surface-active);' : ''}">
                    <td style="font-weight: 600;">
                      <div style="display: flex; align-items: center; gap: 8px;">
                        <span style="width: 8px; height: 8px; border-radius: 50%; background-color: ${isActive ? 'var(--state-success)' : 'var(--state-idle)'};"></span>
                        ${p.name}
                      </div>
                    </td>
                    <td class="font-mono" style="color: var(--text-muted);">${p.path}</td>
                    <td class="font-mono" style="color: var(--cat-git);">⑂ ${p.branch}</td>
                    <td><span class="badge badge-neutral font-mono">${p.activeEnvironment}</span></td>
                    <td class="font-mono" style="color: var(--text-secondary);">${p.activeContext}</td>
                    <td class="font-mono">${p.workflowsCount}</td>
                    <td>${p.plugins.map(pl => `<span class="badge badge-neutral" style="margin-right: 3px;">${pl}</span>`).join("")}</td>
                    <td>
                      <span class="badge badge-${isActive ? 'success' : 'neutral'}">${isActive ? 'ACTIVE' : 'IDLE'}</span>
                    </td>
                    <td>
                      ${isActive ? '<span style="font-size: 11px; color: var(--state-success); font-weight: 600;">✓ Current</span>' : `<button class="btn btn-secondary btn-sm" onclick="store.setActiveProject('${p.id}');">Select</button>`}
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // 3. Project Dashboard
  renderProjectDash() {
    const el = this.containerMap["project-dash"];
    if (!el) return;
    const proj = store.getActiveProject();

    el.innerHTML = `
      <div style="padding: 24px; max-width: 1200px; width: 100%; margin: 0 auto; display: flex; flex-direction: column; gap: 16px;">
        <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border-default); padding-bottom: 14px;">
          <div>
            <div style="font-size: var(--text-lg); font-weight: 700; color: var(--text-primary); display: flex; align-items: center; gap: 10px;">
              ${proj.name}
              <span class="badge badge-success">● ACTIVE</span>
              <span class="badge badge-neutral font-mono">${proj.activeEnvironment}</span>
            </div>
            <div style="font-size: var(--text-xs); color: var(--text-secondary); margin-top: 4px;">
              ${proj.description}
            </div>
          </div>
          <div style="display: flex; gap: 8px;">
            <button class="btn btn-secondary" onclick="store.setView('terminal')">Project Terminal</button>
            <button class="btn btn-primary" onclick="store.setView('studio')">Open Studio Canvas</button>
          </div>
        </div>

        <div class="panel">
          <div class="panel-header">
            <span class="panel-title">Workflows Scoped to this Project</span>
            <button class="btn btn-secondary btn-sm" onclick="store.setView('workflows')">View All →</button>
          </div>
          <div class="panel-body" style="padding: 0;">
            <table class="tech-table">
              <thead>
                <tr><th>Workflow Name</th><th>Trigger</th><th>Nodes</th><th>Last Run</th><th>Next Schedule</th><th>Actions</th></tr>
              </thead>
              <tbody>
                ${INFRASH_DATA.workflows.map(w => `
                  <tr>
                    <td style="font-weight: 600;">${w.name}</td>
                    <td style="color: var(--text-muted);">${w.trigger}</td>
                    <td class="font-mono">${w.nodesCount} nodes</td>
                    <td class="font-mono">${w.lastRun} (${w.duration})</td>
                    <td class="font-mono" style="color: var(--text-secondary);">${w.nextSchedule}</td>
                    <td style="display: flex; gap: 6px;">
                      <button class="btn btn-secondary btn-sm" onclick="store.loadWorkflow('${w.id}')">Edit in Studio</button>
                      <button class="btn btn-run btn-sm" onclick="store.loadWorkflow('${w.id}'); if (window.executionEngine) window.executionEngine.startExecution(false);">Run</button>
                    </td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  // 4. Workflow List
  renderWorkflows() {
    const el = this.containerMap["workflows"];
    if (!el) return;

    el.innerHTML = `
      <div style="padding: 24px; max-width: 1200px; width: 100%; margin: 0 auto; display: flex; flex-direction: column; gap: 16px;">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <div>
            <div style="font-size: var(--text-xl); font-weight: 700; color: var(--text-primary);">Workflows</div>
            <div style="font-size: var(--text-xs); color: var(--text-secondary);">Automated orchestration pipelines and DAG graphs for ${store.getActiveProject().name}.</div>
          </div>
          <button class="btn btn-primary" onclick="store.setView('studio');"><span>+</span> Create New Workflow</button>
        </div>

        <div class="table-container">
          <table class="tech-table">
            <thead>
              <tr>
                <th>Workflow Name</th>
                <th>Status</th>
                <th>Trigger Type</th>
                <th>Stages</th>
                <th>Last Execution</th>
                <th>Schedule</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${INFRASH_DATA.workflows.map(w => `
                <tr class="row-clickable" onclick="store.loadWorkflow('${w.id}')">
                  <td style="font-weight: 600;">
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <span style="font-size: 14px; color: var(--state-running-bright);">⚡</span>
                      ${w.name}
                    </div>
                  </td>
                  <td>
                    <span class="badge badge-${w.status === 'success' ? 'success' : 'neutral'}">
                      ${w.status.toUpperCase()}
                    </span>
                  </td>
                  <td style="color: var(--text-muted);">${w.trigger}</td>
                  <td class="font-mono">${w.nodesCount} stages</td>
                  <td class="font-mono">${w.lastRun} (${w.duration})</td>
                  <td class="font-mono" style="color: var(--text-secondary);">${w.nextSchedule}</td>
                  <td>
                    <div style="display: flex; gap: 6px;">
                      <button class="btn btn-secondary btn-sm" onclick="event.stopPropagation(); store.loadWorkflow('${w.id}');">Open Studio</button>
                      <button class="btn btn-run btn-sm" onclick="event.stopPropagation(); store.loadWorkflow('${w.id}'); if (window.executionEngine) window.executionEngine.startExecution(false);">Run</button>
                    </div>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // 5. Execution History
  renderHistory() {
    const el = this.containerMap["history"];
    if (!el) return;

    el.innerHTML = `
      <div style="padding: 24px; max-width: 1200px; width: 100%; margin: 0 auto; display: flex; flex-direction: column; gap: 16px;">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <div>
            <div style="font-size: var(--text-xl); font-weight: 700; color: var(--text-primary);">Execution Run History</div>
            <div style="font-size: var(--text-xs); color: var(--text-secondary);">Historical execution runs, logs, durations, and output artifacts.</div>
          </div>
          <button class="btn btn-secondary" onclick="store.setView('studio');">Back to Studio</button>
        </div>

        <div class="table-container">
          <table class="tech-table">
            <thead>
              <tr>
                <th>Run ID</th>
                <th>Workflow Name</th>
                <th>Trigger Source</th>
                <th>Execution Status</th>
                <th>Duration</th>
                <th>Started Timestamp</th>
                <th>Initiator</th>
                <th>Inspect</th>
              </tr>
            </thead>
            <tbody>
              ${INFRASH_DATA.executionHistory.map(h => `
                <tr class="row-clickable" onclick="store.setView('studio');">
                  <td class="font-mono" style="font-weight: 700;">${h.runId}</td>
                  <td style="font-weight: 600;">${h.workflowName}</td>
                  <td style="color: var(--text-muted);">${h.trigger}</td>
                  <td>
                    <span class="badge badge-${h.status === 'success' ? 'success' : 'failed'}">
                      ${h.status === 'success' ? '✓ SUCCESS' : '✕ FAILED'}
                    </span>
                  </td>
                  <td class="font-mono">${h.duration}</td>
                  <td style="color: var(--text-muted); font-family: var(--font-mono);">${h.startedAt}</td>
                  <td style="color: var(--text-secondary);">${h.author}</td>
                  <td><button class="btn btn-secondary btn-sm" onclick="event.stopPropagation(); store.setView('studio');">Logs & Graph</button></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // 6. Plugins
  renderPlugins() {
    const el = this.containerMap["plugins"];
    if (!el) return;

    el.innerHTML = `
      <div style="padding: 24px; max-width: 1200px; width: 100%; margin: 0 auto; display: flex; flex-direction: column; gap: 16px;">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <div>
            <div style="font-size: var(--text-xl); font-weight: 700; color: var(--text-primary);">Plugins & Tool Integrations</div>
            <div style="font-size: var(--text-xs); color: var(--text-secondary);">InfraSH plugin architecture: Contributes custom nodes, contexts, commands, and daemons.</div>
          </div>
        </div>

        <div class="table-container">
          <table class="tech-table">
            <thead>
              <tr>
                <th>Plugin</th>
                <th>Version</th>
                <th>Domain Category</th>
                <th>Status</th>
                <th>Capabilities & Description</th>
                <th>Toggle</th>
              </tr>
            </thead>
            <tbody>
              ${INFRASH_DATA.plugins.map(p => `
                <tr>
                  <td style="font-weight: 700; font-family: var(--font-mono);">${p.name}</td>
                  <td class="font-mono" style="color: var(--text-muted);">${p.version}</td>
                  <td><span class="badge badge-neutral">${p.category}</span></td>
                  <td><span class="badge badge-${p.enabled ? 'success' : 'neutral'}">${p.enabled ? 'ENABLED' : 'DISABLED'}</span></td>
                  <td style="color: var(--text-secondary);">${p.description}</td>
                  <td>
                    <button class="btn btn-secondary btn-sm" onclick="window.viewManager.togglePlugin('${p.id}')">
                      ${p.enabled ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  togglePlugin(pluginId) {
    const plugin = INFRASH_DATA.plugins.find(p => p.id === pluginId);
    if (plugin) {
      plugin.enabled = !plugin.enabled;
      this.renderPlugins();
    }
  }

  // 7. Contexts
  renderContexts() {
    const el = this.containerMap["contexts"];
    if (!el) return;

    el.innerHTML = `
      <div style="padding: 24px; max-width: 1200px; width: 100%; margin: 0 auto; display: flex; flex-direction: column; gap: 16px;">
        <div>
          <div style="font-size: var(--text-xl); font-weight: 700; color: var(--text-primary);">Context Manager</div>
          <div style="font-size: var(--text-xs); color: var(--text-secondary);">Project-aware execution scopes influencing available tools and variables.</div>
        </div>

        <div class="table-container">
          <table class="tech-table">
            <thead>
              <tr>
                <th>Context Scope</th>
                <th>Status</th>
                <th>Scoped Working Directory</th>
                <th>Context Capabilities & Tool Access</th>
              </tr>
            </thead>
            <tbody>
              ${INFRASH_DATA.contexts.map(c => `
                <tr>
                  <td class="font-mono" style="font-weight: 700;">${c.name}</td>
                  <td><span class="badge badge-${c.status === 'active' ? 'success' : 'neutral'}">${c.status.toUpperCase()}</span></td>
                  <td class="font-mono" style="color: var(--text-muted);">${c.cwd}</td>
                  <td style="color: var(--text-secondary);">${c.capabilities}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // 8. Scheduler
  renderScheduler() {
    const el = this.containerMap["scheduler"];
    if (!el) return;

    el.innerHTML = `
      <div style="padding: 24px; max-width: 1200px; width: 100%; margin: 0 auto; display: flex; flex-direction: column; gap: 16px;">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <div>
            <div style="font-size: var(--text-xl); font-weight: 700; color: var(--text-primary);">Workflow Scheduler</div>
            <div style="font-size: var(--text-xs); color: var(--text-secondary);">Technical time-based execution schedules and event triggers.</div>
          </div>
          <button class="btn btn-primary" onclick="alert('Creating new scheduled cron job...');"><span>+</span> Add Schedule</button>
        </div>

        <div class="table-container">
          <table class="tech-table">
            <thead>
              <tr>
                <th>Target Workflow</th>
                <th>Human Recurrence</th>
                <th>Cron Expression</th>
                <th>Next Scheduled Execution</th>
                <th>State</th>
                <th>Last Result</th>
              </tr>
            </thead>
            <tbody>
              ${INFRASH_DATA.schedules.map(s => `
                <tr>
                  <td style="font-weight: 600;">${s.workflow}</td>
                  <td style="color: var(--text-secondary);">${s.recurrence}</td>
                  <td class="font-mono" style="color: var(--state-running-bright);">${s.cron}</td>
                  <td class="font-mono" style="color: var(--text-muted);">${s.nextRun}</td>
                  <td><span class="badge badge-${s.enabled ? 'success' : 'neutral'}">${s.enabled ? 'ENABLED' : 'PAUSED'}</span></td>
                  <td><span class="badge badge-success">✓ SUCCESS</span></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // 9. Environments & Secrets
  renderEnvironments() {
    const el = this.containerMap["environments"];
    if (!el) return;

    const env = INFRASH_DATA.environments[0]; // Production

    el.innerHTML = `
      <div style="padding: 24px; max-width: 1200px; width: 100%; margin: 0 auto; display: flex; flex-direction: column; gap: 20px;">
        <div>
          <div style="font-size: var(--text-xl); font-weight: 700; color: var(--text-primary);">Environments & Secrets Vault</div>
          <div style="font-size: var(--text-xs); color: var(--text-secondary);">Scoped configuration variables and encrypted credential storage.</div>
        </div>

        <div class="panel">
          <div class="panel-header">
            <span class="panel-title">Environment Variables (${env.name})</span>
            <button class="btn btn-secondary btn-sm" onclick="alert('Add variable');">+ Add Variable</button>
          </div>
          <div class="panel-body" style="padding: 0;">
            <table class="tech-table">
              <thead>
                <tr><th>Key</th><th>Value</th><th>Target Scope</th></tr>
              </thead>
              <tbody>
                ${env.variables.map(v => `
                  <tr>
                    <td class="font-mono" style="font-weight: 600;">${v.key}</td>
                    <td class="font-mono" style="color: var(--text-muted);">${v.value}</td>
                    <td style="color: var(--text-secondary);">Production / Staging</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>

        <div class="panel">
          <div class="panel-header">
            <span class="panel-title">Encrypted Secrets Vault</span>
            <button class="btn btn-secondary btn-sm" onclick="alert('Add secret');">+ New Secret</button>
          </div>
          <div class="panel-body" style="padding: 0;">
            <table class="tech-table">
              <thead>
                <tr><th>Secret Key</th><th>Encrypted Value</th><th>Status</th></tr>
              </thead>
              <tbody>
                ${env.secrets.map(s => `
                  <tr>
                    <td class="font-mono" style="font-weight: 600;">{{secret.${s.key}}}</td>
                    <td class="font-mono" style="color: var(--text-muted);">${s.masked}</td>
                    <td><span class="badge badge-success">ENCRYPTED</span></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  // 10. Settings
  renderSettings() {
    const el = this.containerMap["settings"];
    if (!el) return;

    el.innerHTML = `
      <div style="padding: 24px; max-width: 800px; width: 100%; margin: 0 auto; display: flex; flex-direction: column; gap: 20px;">
        <div style="font-size: var(--text-xl); font-weight: 700; color: var(--text-primary);">Workstation Settings</div>

        <div class="panel">
          <div class="panel-header"><span class="panel-title">Canvas & Studio Preferences</span></div>
          <div class="panel-body" style="display: flex; flex-direction: column; gap: 12px;">
            <label style="display: flex; justify-content: space-between; align-items: center; font-size: var(--text-xs);">
              <span>Snap Nodes to 10px Technical Grid</span>
              <input type="checkbox" checked>
            </label>
            <label style="display: flex; justify-content: space-between; align-items: center; font-size: var(--text-xs);">
              <span>Render Smooth Orthogonal / Bezier Wires</span>
              <input type="checkbox" checked>
            </label>
            <label style="display: flex; justify-content: space-between; align-items: center; font-size: var(--text-xs);">
              <span>Autosave Workflow Changes Locally</span>
              <input type="checkbox" checked>
            </label>
          </div>
        </div>

        <div class="panel">
          <div class="panel-header"><span class="panel-title">InfraSH Execution Engine</span></div>
          <div class="panel-body" style="display: flex; flex-direction: column; gap: 12px;">
            <label style="display: flex; justify-content: space-between; align-items: center; font-size: var(--text-xs);">
              <span>Concurrent Worker Threads</span>
              <input type="number" class="field-input font-mono" value="4" style="width: 80px;">
            </label>
            <label style="display: flex; justify-content: space-between; align-items: center; font-size: var(--text-xs);">
              <span>Execution Log Retention (Days)</span>
              <input type="number" class="field-input font-mono" value="30" style="width: 80px;">
            </label>
          </div>
        </div>
      </div>
    `;
  }
}

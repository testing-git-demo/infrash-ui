/* InfraSH Contextual Node Inspector Component */

class NodeInspector {
  constructor(panelId) {
    this.panel = document.getElementById(panelId);
    this.heading = this.panel.querySelector(".inspector-heading");
    this.subheading = this.panel.querySelector(".inspector-subheading");
    this.body = this.panel.querySelector(".inspector-body");
    this.deleteBtn = this.panel.querySelector("#inspector-delete-btn");

    this.activeTab = "properties"; // properties, data, policy
    this.init();
  }

  init() {
    // Tab Switching
    const tabs = this.panel.querySelectorAll(".inspector-tab");
    tabs.forEach(tab => {
      tab.addEventListener("click", () => {
        tabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        this.activeTab = tab.dataset.tab;
        this.render();
      });
    });

    if (this.deleteBtn) {
      this.deleteBtn.addEventListener("click", () => {
        const selected = store.getSelectedNode();
        if (selected) {
          store.deleteNode(selected.id);
        }
      });
    }

    store.subscribe("node:selected", (node) => {
      this.render();
    });

    // Initial render
    this.render();
  }

  render() {
    const node = store.getSelectedNode();

    if (!node) {
      this.heading.textContent = "Inspector";
      this.subheading.textContent = "No node selected";
      if (this.deleteBtn) this.deleteBtn.style.display = "none";
      this.body.innerHTML = `
        <div style="color: var(--text-muted); font-size: var(--text-xs); text-align: center; padding: 40px 10px;">
          Select a node on the canvas to inspect its parameters, inputs, and execution rules.
        </div>
      `;
      return;
    }

    if (this.deleteBtn) this.deleteBtn.style.display = "inline-flex";
    this.heading.textContent = node.title;
    this.subheading.textContent = `${node.category.toUpperCase()} • ID: ${node.id}`;

    if (this.activeTab === "properties") {
      this.renderProperties(node);
    } else if (this.activeTab === "data") {
      this.renderDataFlow(node);
    } else if (this.activeTab === "policy") {
      this.renderPolicy(node);
    }
  }

  renderProperties(node) {
    let fieldsHtml = `
      <div class="inspector-field">
        <label class="field-label">Node Label</label>
        <input type="text" class="field-input" id="prop-title" value="${this.escapeHtml(node.title)}">
      </div>
      <div class="inspector-field">
        <label class="field-label">Subtitle / Hint</label>
        <input type="text" class="field-input" id="prop-subtext" value="${this.escapeHtml(node.subtext || "")}">
      </div>
    `;

    // Dynamic fields based on node type
    const p = node.props || {};

    if (node.type.startsWith("docker")) {
      fieldsHtml += `
        <div class="inspector-field">
          <label class="field-label">Image Tag <span class="field-hint">e.g. org/repo:tag</span></label>
          <input type="text" class="field-input font-mono" id="prop-image" value="${this.escapeHtml(p.image || "infra-service:latest")}">
        </div>
        <div class="inspector-field">
          <label class="field-label">Dockerfile Path</label>
          <input type="text" class="field-input font-mono" id="prop-dockerfile" value="${this.escapeHtml(p.dockerfile || "./Dockerfile")}">
        </div>
        <div class="inspector-field">
          <label class="field-label">Build Context</label>
          <input type="text" class="field-input font-mono" id="prop-context" value="${this.escapeHtml(p.context || ".")}">
        </div>
        <div class="inspector-field">
          <label class="field-label" style="display:flex; align-items:center; gap:8px;">
            <input type="checkbox" id="prop-cache" ${p.cache ? "checked" : ""}>
            Enable Layer Caching (BuildKit)
          </label>
        </div>
      `;
    } else if (node.type.startsWith("sys")) {
      fieldsHtml += `
        <div class="inspector-field">
          <label class="field-label">Shell Command</label>
          <textarea class="field-textarea" id="prop-command">${this.escapeHtml(p.command || "echo 'Starting...'")}</textarea>
        </div>
        <div class="inspector-field">
          <label class="field-label">Working Directory</label>
          <input type="text" class="field-input font-mono" id="prop-cwd" value="${this.escapeHtml(p.cwd || "./src")}">
        </div>
      `;
    } else if (node.type.startsWith("net_http")) {
      fieldsHtml += `
        <div class="inspector-field">
          <label class="field-label">HTTP Method</label>
          <select class="field-select" id="prop-method">
            <option value="GET" ${p.method === "GET" ? "selected" : ""}>GET</option>
            <option value="POST" ${p.method === "POST" ? "selected" : ""}>POST</option>
            <option value="PUT" ${p.method === "PUT" ? "selected" : ""}>PUT</option>
            <option value="DELETE" ${p.method === "DELETE" ? "selected" : ""}>DELETE</option>
          </select>
        </div>
        <div class="inspector-field">
          <label class="field-label">Endpoint URL</label>
          <input type="text" class="field-input font-mono" id="prop-url" value="${this.escapeHtml(p.url || "https://api.internal/health")}">
        </div>
        <div class="inspector-field">
          <label class="field-label">Expected HTTP Status</label>
          <input type="number" class="field-input font-mono" id="prop-expectedStatus" value="${p.expectedStatus || 200}">
        </div>
      `;
    } else if (node.type.startsWith("logic_condition")) {
      fieldsHtml += `
        <div class="inspector-field">
          <label class="field-label">Condition Expression <span class="field-hint">evaluated as bool</span></label>
          <input type="text" class="field-input font-mono" id="prop-expression" value="${this.escapeHtml(p.expression || "{{node.exit_code}} == 0")}">
        </div>
        <div class="inspector-field">
          <label class="field-label">True Path Destination</label>
          <input type="text" class="field-input" id="prop-truePath" value="${this.escapeHtml(p.truePath || "deploy")}">
        </div>
        <div class="inspector-field">
          <label class="field-label">False Path Destination (Rollback)</label>
          <input type="text" class="field-input" id="prop-falsePath" value="${this.escapeHtml(p.falsePath || "rollback")}">
        </div>
      `;
    } else if (node.type.startsWith("agent")) {
      fieldsHtml += `
        <div class="inspector-field">
          <label class="field-label">Agent Role / Model</label>
          <select class="field-select" id="prop-agentModel">
            <option value="security-audit-v2" selected>Security Audit Agent (deep-audit-v2)</option>
            <option value="test-synth-v1">Test Synthesis Agent (qa-runner-v1)</option>
            <option value="code-refactor-v1">Refactor Agent (ast-transform-v1)</option>
          </select>
        </div>
        <div class="inspector-field">
          <label class="field-label">Target Scope / Files</label>
          <input type="text" class="field-input font-mono" id="prop-target" value="${this.escapeHtml(p.target || "src/")}">
        </div>
        <div class="inspector-field">
          <label class="field-label">Severity Threshold</label>
          <select class="field-select" id="prop-threshold">
            <option value="High/Critical" selected>High / Critical CVEs only</option>
            <option value="Medium">Medium and above</option>
            <option value="All">All warnings</option>
          </select>
        </div>
      `;
    } else if (node.type.startsWith("notif")) {
      fieldsHtml += `
        <div class="inspector-field">
          <label class="field-label">Channel / Recipient</label>
          <input type="text" class="field-input font-mono" id="prop-channel" value="${this.escapeHtml(p.channel || "#ops-alerts")}">
        </div>
        <div class="inspector-field">
          <label class="field-label">Message Template</label>
          <textarea class="field-textarea" id="prop-message">${this.escapeHtml(p.message || "Pipeline update: {{workflow.name}} - status: {{workflow.status}}")}</textarea>
        </div>
      `;
    } else {
      // General JSON fallback for other node types
      fieldsHtml += `
        <div class="inspector-field">
          <label class="field-label">Raw Properties (JSON)</label>
          <textarea class="field-textarea" id="prop-rawJson">${this.escapeHtml(JSON.stringify(p, null, 2))}</textarea>
        </div>
      `;
    }

    this.body.innerHTML = fieldsHtml;
    this.bindInputs(node);
  }

  renderDataFlow(node) {
    this.body.innerHTML = `
      <div style="font-size: var(--text-xs); color: var(--text-secondary); margin-bottom: 8px;">
        Available context variables and data inputs for this node:
      </div>
      <div class="table-container">
        <table class="tech-table">
          <thead>
            <tr><th>Variable</th><th>Resolved Value</th></tr>
          </thead>
          <tbody>
            <tr><td class="font-mono">{{project.name}}</td><td>InfraSH Core</td></tr>
            <tr><td class="font-mono">{{project.environment}}</td><td>production</td></tr>
            <tr><td class="font-mono">{{workflow.version}}</td><td>2.4.1</td></tr>
            <tr><td class="font-mono">{{git.commit}}</td><td>8a4f92d</td></tr>
            <tr><td class="font-mono">{{secret.DOCKER_AUTH}}</td><td>[PROTECTED SECRET]</td></tr>
            <tr><td class="font-mono">{{prev.exit_code}}</td><td>0</td></tr>
          </tbody>
        </table>
      </div>
    `;
  }

  renderPolicy(node) {
    this.body.innerHTML = `
      <div class="inspector-field">
        <label class="field-label">Execution Timeout</label>
        <input type="text" class="field-input font-mono" value="300s">
      </div>
      <div class="inspector-field">
        <label class="field-label">Max Retries on Failure</label>
        <input type="number" class="field-input font-mono" value="2" min="0" max="10">
      </div>
      <div class="inspector-field">
        <label class="field-label">Failure Strategy</label>
        <select class="field-select">
          <option value="abort">Halt Pipeline Immediately</option>
          <option value="rollback" selected>Execute Rollback Path</option>
          <option value="ignore">Continue (Non-blocking)</option>
        </select>
      </div>
      <div class="inspector-field">
        <label class="field-label">Execution Priority</label>
        <select class="field-select">
          <option value="high" selected>High (Dedicated Worker)</option>
          <option value="normal">Standard Priority</option>
          <option value="low">Low / Batch</option>
        </select>
      </div>
    `;
  }

  bindInputs(node) {
    const titleInput = this.body.querySelector("#prop-title");
    const subtextInput = this.body.querySelector("#prop-subtext");

    if (titleInput) {
      titleInput.addEventListener("input", (e) => {
        store.updateNodeProps(node.id, { title: e.target.value });
      });
    }

    if (subtextInput) {
      subtextInput.addEventListener("input", (e) => {
        store.updateNodeProps(node.id, { subtext: e.target.value });
      });
    }

    // Node specific bindings
    const imageInput = this.body.querySelector("#prop-image");
    if (imageInput) {
      imageInput.addEventListener("input", (e) => {
        store.updateNodeProps(node.id, { image: e.target.value, subtext: e.target.value });
      });
    }

    const commandInput = this.body.querySelector("#prop-command");
    if (commandInput) {
      commandInput.addEventListener("input", (e) => {
        store.updateNodeProps(node.id, { command: e.target.value, subtext: e.target.value.slice(0, 24) });
      });
    }

    const exprInput = this.body.querySelector("#prop-expression");
    if (exprInput) {
      exprInput.addEventListener("input", (e) => {
        store.updateNodeProps(node.id, { expression: e.target.value, subtext: e.target.value });
      });
    }
  }

  escapeHtml(str) {
    if (!str) return "";
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
}

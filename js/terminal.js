/* InfraSH Integrated Terminal Panel */

class IntegratedTerminal {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.output = this.container.querySelector(".terminal-output");
    this.input = this.container.querySelector(".terminal-input");
    this.promptEl = this.container.querySelector(".terminal-prompt");

    this.commandHistory = [];
    this.historyIndex = -1;

    this.init();
  }

  init() {
    this.updatePrompt();

    store.subscribe("project:changed", () => this.updatePrompt());

    if (this.input) {
      this.input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          const command = this.input.value.trim();
          this.executeCommand(command);
          if (command) {
            this.commandHistory.push(command);
            this.historyIndex = this.commandHistory.length;
          }
          this.input.value = "";
        } else if (e.key === "ArrowUp") {
          if (this.historyIndex > 0) {
            this.historyIndex--;
            this.input.value = this.commandHistory[this.historyIndex] || "";
          }
        } else if (e.key === "ArrowDown") {
          if (this.historyIndex < this.commandHistory.length - 1) {
            this.historyIndex++;
            this.input.value = this.commandHistory[this.historyIndex] || "";
          } else {
            this.historyIndex = this.commandHistory.length;
            this.input.value = "";
          }
        }
      });
    }

    // Welcome message
    this.appendOutput("info", "InfraSH Workstation Terminal Bridge v2.0 [Session Active]");
    this.appendOutput("info", "Type 'help' for available commands, 'run' to execute active workflow.");
  }

  updatePrompt() {
    const proj = store.getActiveProject();
    if (this.promptEl) {
      this.promptEl.textContent = `InfraSH [${proj.name}]> `;
    }
  }

  executeCommand(raw) {
    if (!raw) {
      this.appendOutput("command", `${this.promptEl.textContent}`);
      return;
    }

    this.appendOutput("command", `${this.promptEl.textContent}${raw}`);
    const [cmd, ...args] = raw.split(" ");

    switch (cmd.toLowerCase()) {
      case "help":
        this.appendOutput("info", "Available Workstation Commands:");
        this.appendOutput("info", "  projects       - List all active projects");
        this.appendOutput("info", "  workflows      - List workflows for active project");
        this.appendOutput("info", "  run            - Execute the current visual workflow");
        this.appendOutput("info", "  context        - Display active execution context");
        this.appendOutput("info", "  plugins        - Display registered tool plugins");
        this.appendOutput("info", "  env            - Show environment variables");
        this.appendOutput("info", "  version        - Show InfraSH runtime version");
        this.appendOutput("info", "  clear          - Clear terminal screen");
        break;

      case "projects":
        this.appendOutput("success", "Active Projects:");
        INFRASH_DATA.projects.forEach(p => {
          this.appendOutput("info", `  • ${p.name.padEnd(25)} [${p.activeEnvironment}] ${p.workflowsCount} workflows`);
        });
        break;

      case "workflows":
        this.appendOutput("success", `Workflows in [${store.getActiveProject().name}]:`);
        INFRASH_DATA.workflows.forEach(w => {
          this.appendOutput("info", `  • ${w.name.padEnd(35)} (trigger: ${w.trigger}, last: ${w.lastRun})`);
        });
        break;

      case "run":
        this.appendOutput("success", `Dispatching workflow execution: ${store.currentWorkflow.name}`);
        if (window.executionEngine) {
          window.executionEngine.startExecution(false);
        }
        break;

      case "context":
        this.appendOutput("info", `Current Context: ${store.getActiveProject().activeContext}`);
        this.appendOutput("info", `Target Directory: ${store.getActiveProject().path}`);
        break;

      case "plugins":
        this.appendOutput("success", "Installed Plugins:");
        INFRASH_DATA.plugins.forEach(p => {
          this.appendOutput("info", `  [${p.enabled ? "ENABLED" : "DISABLED"}] ${p.name.padEnd(14)} ${p.version} - ${p.description}`);
        });
        break;

      case "env":
        this.appendOutput("info", `Active Environment: ${store.getActiveProject().activeEnvironment}`);
        const activeEnv = INFRASH_DATA.environments.find(e => e.key === store.getActiveProject().activeEnvironment) || INFRASH_DATA.environments[0];
        activeEnv.variables.forEach(v => {
          this.appendOutput("info", `  ${v.key.padEnd(16)} = ${v.value}`);
        });
        break;

      case "version":
        this.appendOutput("info", "InfraSH Technical Workstation v2.0.1 (Architecture: OCI/K8s/Git/Native)");
        break;

      case "clear":
      case "cls":
        if (this.output) this.output.innerHTML = "";
        break;

      default:
        this.appendOutput("error", `Command not recognized: '${cmd}'. Type 'help' for command list.`);
        break;
    }
  }

  appendOutput(type, text) {
    if (!this.output) return;
    const line = document.createElement("div");
    line.className = `terminal-line ${type}`;
    line.textContent = text;
    this.output.appendChild(line);
    this.output.scrollTop = this.output.scrollHeight;
  }
}

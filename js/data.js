/* InfraSH Data Store & Realistic Technical Mock Models */

const INFRASH_DATA = {
  projects: [
    {
      id: "p-infrash",
      name: "InfraSH Core",
      path: "/workspaces/infrash-engine",
      branch: "main",
      status: "active",
      description: "Visual technical workspace and workflow orchestration engine.",
      environments: ["development", "staging", "production"],
      activeEnvironment: "production",
      activeContext: "ROOT",
      plugins: ["GitSH", "DockerSH", "NetSH", "TerraformSH"],
      workflowsCount: 7,
      totalRuns: 248,
      successRate: "98.4%",
      avgDuration: "42.8s",
      lastActivity: "2 mins ago by dev-operator"
    },
    {
      id: "p-electrohorse",
      name: "ElectroHorse EV Telemetry",
      path: "/workspaces/electrohorse-iot",
      branch: "develop",
      status: "active",
      description: "Embedded CAN-bus data processor and MQTT telemetry microservices.",
      environments: ["development", "staging"],
      activeEnvironment: "staging",
      activeContext: "DOCKER",
      plugins: ["GitSH", "DockerSH", "NetSH"],
      workflowsCount: 4,
      totalRuns: 112,
      successRate: "96.1%",
      avgDuration: "31.2s",
      lastActivity: "18 mins ago by build-bot"
    },
    {
      id: "p-homelab",
      name: "HomeLab Cluster",
      path: "/workspaces/homelab-infra",
      branch: "cluster-v3",
      status: "idle",
      description: "Bare-metal K3s orchestrator, WireGuard VPN gateways, and ZFS backups.",
      environments: ["production"],
      activeEnvironment: "production",
      activeContext: "KUBERNETES",
      plugins: ["NetSH", "TerraformSH"],
      workflowsCount: 6,
      totalRuns: 430,
      successRate: "99.1%",
      avgDuration: "64.0s",
      lastActivity: "1 hour ago by cron-scheduler"
    },
    {
      id: "p-datapipeline",
      name: "DataPipeline ETL",
      path: "/workspaces/datapipeline-stream",
      branch: "master",
      status: "active",
      description: "High-throughput Kafka streaming, Parquet aggregations, and ClickHouse sinks.",
      environments: ["staging", "production"],
      activeEnvironment: "production",
      activeContext: "SYSTEM",
      plugins: ["DockerSH", "NetSH"],
      workflowsCount: 5,
      totalRuns: 89,
      successRate: "94.3%",
      avgDuration: "128.5s",
      lastActivity: "3 hours ago by etl-agent"
    }
  ],

  // Node Catalog for the Workflow Studio (10 Categories)
  nodeCatalog: [
    {
      category: "Git",
      color: "var(--cat-git)",
      nodes: [
        { type: "git_clone", label: "Git Clone", subtext: "Clone remote repository", defaultProps: { repo: "https://github.com/org/repo.git", branch: "main", depth: 1 } },
        { type: "git_pull", label: "Git Pull", subtext: "Pull latest remote commits", defaultProps: { remote: "origin", branch: "main" } },
        { type: "git_commit", label: "Git Commit", subtext: "Stage and commit changes", defaultProps: { message: "chore(automated): pipeline update", author: "InfraSH Bot" } },
        { type: "git_push", label: "Git Push", subtext: "Push commits to remote", defaultProps: { remote: "origin", branch: "main", force: false } },
        { type: "git_branch", label: "Git Branch", subtext: "Create or switch branch", defaultProps: { branch: "release/v2.4" } },
        { type: "git_tag", label: "Git Tag", subtext: "Create signed semantic tag", defaultProps: { tag: "v{{workflow.version}}" } }
      ]
    },
    {
      category: "Docker",
      color: "var(--cat-docker)",
      nodes: [
        { type: "docker_build", label: "Docker Build", subtext: "Build container image", defaultProps: { image: "org/infra-api:v2.4.1", dockerfile: "./Dockerfile", context: ".", cache: true, timeout: "300s" } },
        { type: "docker_run", label: "Docker Run", subtext: "Spawn new container", defaultProps: { image: "org/infra-api:v2.4.1", ports: "8080:8080", daemon: true, env: "NODE_ENV=production" } },
        { type: "docker_stop", label: "Docker Stop", subtext: "Gracefully stop container", defaultProps: { container: "infra-api-staging", timeout: 10 } },
        { type: "docker_compose_up", label: "Compose Up", subtext: "Start compose services", defaultProps: { file: "docker-compose.yml", detached: true } },
        { type: "docker_logs", label: "Container Logs", subtext: "Collect container stdout", defaultProps: { container: "infra-api", tail: 200 } }
      ]
    },
    {
      category: "Network",
      color: "var(--cat-network)",
      nodes: [
        { type: "net_http", label: "HTTP Request", subtext: "REST/GraphQL API probe", defaultProps: { method: "GET", url: "https://api.internal/health", expectedStatus: 200, timeout: "10s" } },
        { type: "net_ssh", label: "SSH Command", subtext: "Execute remote shell", defaultProps: { host: "node-01.infra.internal", port: 22, user: "deploy", command: "uptime" } },
        { type: "net_port_check", label: "Port Check", subtext: "TCP socket connectivity", defaultProps: { host: "10.0.4.12", port: 5432, timeout: 5 } },
        { type: "net_dns", label: "DNS Lookup", subtext: "Resolve DNS record", defaultProps: { domain: "api.infra.internal", recordType: "A" } }
      ]
    },
    {
      category: "System",
      color: "var(--cat-system)",
      nodes: [
        { type: "sys_command", label: "Run Command", subtext: "Execute local shell binary", defaultProps: { command: "npm test -- --ci", cwd: "./src", timeout: "120s" } },
        { type: "sys_script", label: "Run Script", subtext: "Execute bash or python script", defaultProps: { interpreter: "/bin/bash", scriptPath: "scripts/deploy.sh" } },
        { type: "sys_read_file", label: "Read File", subtext: "Load file into variable", defaultProps: { path: "version.json", varName: "app_version" } },
        { type: "sys_copy", label: "File Copy", subtext: "Copy files with progress", defaultProps: { src: "dist/", dest: "/var/www/html/" } },
        { type: "sys_set_var", label: "Set Variable", subtext: "Store dynamic variable", defaultProps: { key: "DEPLOY_STAGE", value: "production" } }
      ]
    },
    {
      category: "Infrastructure",
      color: "var(--cat-infra)",
      nodes: [
        { type: "infra_tf_plan", label: "Terraform Plan", subtext: "Generate IaC execution plan", defaultProps: { dir: "./terraform", varFile: "prod.tfvars" } },
        { type: "infra_tf_apply", label: "Terraform Apply", subtext: "Apply infrastructure state", defaultProps: { dir: "./terraform", autoApprove: false } },
        { type: "infra_k8s_deploy", label: "K8s Deploy", subtext: "Rolling deployment rollout", defaultProps: { manifest: "k8s/deployment.yaml", namespace: "production" } },
        { type: "infra_ansible", label: "Ansible Playbook", subtext: "Execute configuration playbook", defaultProps: { playbook: "site.yml", inventory: "hosts.ini" } }
      ]
    },
    {
      category: "Logic",
      color: "var(--cat-logic)",
      nodes: [
        { type: "logic_condition", label: "Condition Branch", subtext: "If / Else evaluation", defaultProps: { expression: "{{test.exit_code}} == 0", truePath: "deploy", falsePath: "rollback" } },
        { type: "logic_parallel", label: "Parallel Fork", subtext: "Execute branches concurrently", defaultProps: { maxConcurrency: 4, failFast: true } },
        { type: "logic_retry", label: "Retry Loop", subtext: "Retry block on failure", defaultProps: { maxRetries: 3, delaySec: 5, backoff: "exponential" } },
        { type: "logic_wait", label: "Wait / Delay", subtext: "Pause execution pipeline", defaultProps: { durationSec: 15, reason: "Allow cluster warm-up" } }
      ]
    },
    {
      category: "Events",
      color: "var(--cat-events)",
      nodes: [
        { type: "event_git_push", label: "Git Push Event", subtext: "Triggered on repository commit", defaultProps: { branch: "main", tagFilter: "*" } },
        { type: "event_cron", label: "Cron Schedule", subtext: "Time-based scheduled trigger", defaultProps: { schedule: "0 2 * * *", timezone: "UTC" } },
        { type: "event_webhook", label: "Webhook Trigger", subtext: "Incoming HTTP webhook endpoint", defaultProps: { endpoint: "/hooks/infrash-deploy", auth: "HMAC-SHA256" } },
        { type: "event_manual", label: "Manual Trigger", subtext: "Operator interactive click", defaultProps: { requireConfirmation: true, roleRequired: "operator" } }
      ]
    },
    {
      category: "Notifications",
      color: "var(--cat-notif)",
      nodes: [
        { type: "notif_slack", label: "Slack Alert", subtext: "Send rich webhook message", defaultProps: { channel: "#ops-deploys", message: "Production deployment status: {{workflow.status}}" } },
        { type: "notif_discord", label: "Discord Webhook", subtext: "Post embed to Discord channel", defaultProps: { webhookVar: "DISCORD_WEBHOOK_URL", content: "Build completed for {{workflow.name}}" } },
        { type: "notif_email", label: "Email Alert", subtext: "Send summary notification", defaultProps: { to: "sre-team@org.internal", subject: "[ALERT] Workflow {{workflow.name}} {{workflow.status}}" } }
      ]
    },
    {
      category: "Agents",
      color: "var(--cat-agent)",
      nodes: [
        { type: "agent_security", label: "Security Audit Agent", subtext: "Automated vulnerability scan", defaultProps: { target: "src/", threshold: "High/Critical", ruleSet: "OWASP-Top10" } },
        { type: "agent_test", label: "Testing Agent", subtext: "Generates and runs regression tests", defaultProps: { coverageTarget: "85%", fuzzing: false } },
        { type: "agent_code", label: "Coding Agent", subtext: "Automated patch / refactor agent", defaultProps: { task: "bump-dependencies", autoPr: true } }
      ]
    },
    {
      category: "Workflows",
      color: "var(--cat-workflow)",
      nodes: [
        { type: "sub_workflow", label: "Call Sub-Workflow", subtext: "Execute nested reusable workflow", defaultProps: { workflowId: "wf-backup-sync", awaitCompletion: true } }
      ]
    }
  ],

  // Default Realistic CI/CD Workflow Model
  defaultWorkflow: {
    id: "wf-deploy-prod",
    name: "CI/CD Production Deployment",
    projectId: "p-infrash",
    status: "idle", // idle, running, success, failed
    lastRun: "Today 19:04 (84.9s)",
    nextSchedule: "Daily at 02:00 UTC",
    version: "2.4.1",
    nodes: [
      {
        id: "node-1",
        type: "event_git_push",
        category: "Events",
        title: "Git Push Trigger",
        subtext: "branch: main",
        x: 320,
        y: 40,
        status: "idle",
        props: { branch: "main", repo: "github.com/org/infrash-engine", author: "lead-dev" }
      },
      {
        id: "node-2",
        type: "sys_command",
        category: "System",
        title: "Run Test Suite",
        subtext: "npm test -- --ci",
        x: 320,
        y: 180,
        status: "idle",
        props: { command: "npm test -- --coverage --ci", timeout: "180s", failFast: true }
      },
      {
        id: "node-3",
        type: "agent_security",
        category: "Agents",
        title: "Security Scan",
        subtext: "OWASP SAST Scanner",
        x: 320,
        y: 320,
        status: "idle",
        props: { target: "src/", ruleSet: "OWASP-Top10", failOnHighSeverity: true }
      },
      {
        id: "node-4",
        type: "docker_build",
        category: "Docker",
        title: "Docker Build Image",
        subtext: "org/infra-api:v2.4.1",
        x: 320,
        y: 460,
        status: "idle",
        props: { image: "org/infra-api:v2.4.1", dockerfile: "./Dockerfile", context: ".", cache: true, timeout: "300s" }
      },
      {
        id: "node-5",
        type: "infra_k8s_deploy",
        category: "Infrastructure",
        title: "K8s Rollout Deploy",
        subtext: "prod-cluster / api-v2",
        x: 180,
        y: 610,
        status: "idle",
        props: { namespace: "production", manifest: "k8s/production.yaml", rollbackOnFail: true }
      },
      {
        id: "node-6",
        type: "notif_slack",
        category: "Notifications",
        title: "Slack Notification",
        subtext: "#ops-deployments",
        x: 480,
        y: 610,
        status: "idle",
        props: { channel: "#ops-deployments", webhook: "SLACK_DEPLOY_WEBHOOK" }
      },
      {
        id: "node-7",
        type: "net_http",
        category: "Network",
        title: "Health Check Probe",
        subtext: "GET /health (HTTP 200)",
        x: 180,
        y: 750,
        status: "idle",
        props: { url: "https://api.infra.internal/health", expectedCode: 200, retries: 5, intervalSec: 3 }
      },
      {
        id: "node-8",
        type: "logic_condition",
        category: "Logic",
        title: "Success / Rollback",
        subtext: "Branch: OK or Abort",
        x: 180,
        y: 890,
        status: "idle",
        props: { expression: "{{node-7.status}} == 200", truePath: "COMPLETE", falsePath: "ROLLBACK" }
      }
    ],
    edges: [
      { id: "e1-2", from: "node-1", to: "node-2", type: "success" },
      { id: "e2-3", from: "node-2", to: "node-3", type: "success" },
      { id: "e3-4", from: "node-3", to: "node-4", type: "success" },
      { id: "e4-5", from: "node-4", to: "node-5", type: "success" },
      { id: "e4-6", from: "node-4", to: "node-6", type: "always" },
      { id: "e5-7", from: "node-5", to: "node-7", type: "success" },
      { id: "e7-8", from: "node-7", to: "node-8", type: "success" }
    ]
  },

  // Additional Workflows for the Workflow List screen
  workflows: [
    {
      id: "wf-deploy-prod",
      name: "CI/CD Production Deployment",
      projectId: "p-infrash",
      status: "idle",
      trigger: "Git Push",
      nodesCount: 8,
      lastRun: "Today 19:04",
      duration: "84.9s",
      nextSchedule: "Daily 02:00 UTC"
    },
    {
      id: "wf-nightly-audit",
      name: "Nightly Security & Dependency Audit",
      projectId: "p-infrash",
      status: "success",
      trigger: "Cron (0 3 * * *)",
      nodesCount: 5,
      lastRun: "Yesterday 03:00",
      duration: "142.1s",
      nextSchedule: "Tomorrow 03:00 UTC"
    },
    {
      id: "wf-db-backup",
      name: "PostgreSQL Snapshot & Offsite S3 Sync",
      projectId: "p-infrash",
      status: "success",
      trigger: "Cron (0 */6 * * *)",
      nodesCount: 6,
      lastRun: "Today 18:00",
      duration: "68.3s",
      nextSchedule: "Today 24:00 UTC"
    },
    {
      id: "wf-cluster-rebalance",
      name: "K8s Node Autoscaling & Drain",
      projectId: "p-infrash",
      status: "idle",
      trigger: "Webhook",
      nodesCount: 7,
      lastRun: "14 Sep 11:20",
      duration: "95.0s",
      nextSchedule: "On Event"
    },
    {
      id: "wf-cert-renewal",
      name: "Let's Encrypt TLS Certificate Rotation",
      projectId: "p-infrash",
      status: "success",
      trigger: "Cron (Weekly Sun)",
      nodesCount: 4,
      lastRun: "15 Sep 00:00",
      duration: "24.5s",
      nextSchedule: "22 Sep 00:00 UTC"
    }
  ],

  // Execution History
  executionHistory: [
    { runId: "#104", workflowName: "CI/CD Production Deployment", trigger: "Git Push (main:8a4f92d)", status: "success", duration: "84.9s", startedAt: "Today 19:04:12", author: "dev-operator" },
    { runId: "#103", workflowName: "CI/CD Production Deployment", trigger: "Git Push (main:f31b87c)", status: "success", duration: "81.2s", startedAt: "Today 18:00:05", author: "lead-dev" },
    { runId: "#102", workflowName: "CI/CD Production Deployment", trigger: "Git Push (main:092d31a)", status: "failed", duration: "12.7s", startedAt: "Today 17:00:34", author: "junior-dev" },
    { runId: "#101", workflowName: "CI/CD Production Deployment", trigger: "Manual Operator", status: "success", duration: "79.4s", startedAt: "Today 16:00:19", author: "sre-team" },
    { runId: "#100", workflowName: "PostgreSQL Snapshot & Offsite S3 Sync", trigger: "Cron Schedule", status: "success", duration: "68.3s", startedAt: "Today 18:00:00", author: "system" },
    { runId: "#099", workflowName: "Nightly Security & Dependency Audit", trigger: "Cron Schedule", status: "success", duration: "142.1s", startedAt: "Yesterday 03:00:00", author: "system" }
  ],

  // Plugins Catalog
  plugins: [
    { id: "pl-git", name: "GitSH", version: "v1.2.0", enabled: true, category: "VCS Orchestration", description: "Git repository management, branch automation, and signed tag flows." },
    { id: "pl-docker", name: "DockerSH", version: "v2.0.4", enabled: true, category: "Containerization", description: "OCI container image building, local daemon control, and compose stacks." },
    { id: "pl-net", name: "NetSH", version: "v1.1.0", enabled: true, category: "Networking", description: "Network diagnostics, HTTP API monitoring, DNS checks, and SSH execution." },
    { id: "pl-tf", name: "TerraformSH", version: "v0.9.1", enabled: true, category: "Infrastructure as Code", description: "Terraform state planning, resource graph analysis, and managed apply runs." },
    { id: "pl-k8s", name: "KubeSH", version: "v1.4.0", enabled: true, category: "Container Orchestration", description: "Kubernetes cluster deployments, pod logs, secret mapping, and rollout status." },
    { id: "pl-ansible", name: "AnsibleSH", version: "v1.0.2", enabled: false, category: "Configuration Management", description: "Idempotent playbook execution across hybrid cloud inventories." }
  ],

  // Contexts
  contexts: [
    { name: "ROOT", status: "active", capabilities: "Global shell dispatch, project switching, system utilities", cwd: "workspace/" },
    { name: "PROJECT", status: "ready", capabilities: "Project workspace scoping, file system isolation, local config", cwd: "workspace/InfraSH/" },
    { name: "GIT", status: "ready", capabilities: "Branch manipulation, commit signing, remote syncing", cwd: "workspace/InfraSH/.git" },
    { name: "DOCKER", status: "ready", capabilities: "Daemon bridge, socket communication, image caching", cwd: "/var/run/docker.sock" },
    { name: "KUBERNETES", status: "ready", capabilities: "Kubeconfig authorization, pod lifecycle, service mesh", cwd: "~/.kube/config" },
    { name: "SYSTEM", status: "ready", capabilities: "Host execution, process supervisor, resource limits", cwd: "/" }
  ],

  // Schedules
  schedules: [
    { id: "sch-1", workflow: "CI/CD Production Deployment", recurrence: "Daily at 02:00 UTC", cron: "0 2 * * *", nextRun: "Tomorrow 02:00:00", enabled: true, lastResult: "success" },
    { id: "sch-2", workflow: "PostgreSQL Snapshot & Offsite S3 Sync", recurrence: "Every 6 hours", cron: "0 */6 * * *", nextRun: "Today 24:00:00", enabled: true, lastResult: "success" },
    { id: "sch-3", workflow: "Nightly Security & Dependency Audit", recurrence: "Daily at 03:00 UTC", cron: "0 3 * * *", nextRun: "Tomorrow 03:00:00", enabled: true, lastResult: "success" },
    { id: "sch-4", workflow: "Let's Encrypt TLS Certificate Rotation", recurrence: "Weekly on Sunday 00:00", cron: "0 0 * * 0", nextRun: "Sunday 00:00:00", enabled: true, lastResult: "success" }
  ],

  // Environments & Secrets
  environments: [
    {
      name: "Production",
      key: "production",
      isDefault: true,
      variables: [
        { key: "API_URL", value: "https://api.infra.internal" },
        { key: "NODE_ENV", value: "production" },
        { key: "LOG_LEVEL", value: "warn" },
        { key: "K8S_REPLICAS", value: "8" },
        { key: "TIMEOUT_MS", value: "5000" }
      ],
      secrets: [
        { key: "GITHUB_DEPLOY_KEY", masked: "••••••••••••••••••••••••" },
        { key: "DOCKER_REGISTRY_TOKEN", masked: "••••••••••••••••••••••••" },
        { key: "SLACK_DEPLOY_WEBHOOK", masked: "••••••••••••••••••••••••" },
        { key: "PROD_DATABASE_URL", masked: "••••••••••••••••••••••••" }
      ]
    },
    {
      name: "Staging",
      key: "staging",
      isDefault: false,
      variables: [
        { key: "API_URL", value: "https://staging-api.infra.internal" },
        { key: "NODE_ENV", value: "staging" },
        { key: "LOG_LEVEL", value: "info" },
        { key: "K8S_REPLICAS", value: "2" }
      ],
      secrets: [
        { key: "GITHUB_DEPLOY_KEY", masked: "••••••••••••••••••••••••" },
        { key: "STAGING_DATABASE_URL", masked: "••••••••••••••••••••••••" }
      ]
    }
  ]
};

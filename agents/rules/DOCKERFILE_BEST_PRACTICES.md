# Dockerfile Engineering & Container Image Security Guidelines

Actionable, security-first standards for containerizing applications. Prioritize reproducibility, non-root execution, supply chain integrity, and minimal attack surface over superficial size reduction.

---

## 1. Base Image & Security

- **Pin Identifiers**: Use official, maintained base images pinned by explicit version tag or immutable SHA256 digest. Never deploy `latest` to production.
- **Select Variants Deliberately**: Choose slim, Alpine, or Distroless variants only after verifying native dependency and runtime library compatibility (e.g., `glibc` vs. `musl`).
- **Enforce Non-Root Execution**:
  - Run the application under an explicit, unprivileged UID/GID.
  - Set read-only permissions on application binaries and source files; restrict write access strictly to required operational directories (logs, temp, uploads).
- **Isolate Host Daemon**: Never mount `/var/run/docker.sock` unless explicitly required and architecturally approved.

---

## 2. Multi-Stage Builds & Dependency Management

- **Separate Build and Runtime**: Use multi-stage builds (`AS deps`, `AS builder`, `AS runtime`). Compilers, SDKs, dev dependencies, and build toolchains must not reach the production image.
- **Deterministic Installs**: Install dependencies using project lockfiles and reproducible commands (e.g., `npm ci`, `poetry install --no-dev`).
- **Optimize Layer Caching**: Copy dependency manifests before copying application source code.
- **Leverage BuildKit**:
  - Use cache mounts (`--mount=type=cache`) for package managers (e.g., `pip`, `npm`, `apt`).
  - Chain package manager updates, installs, and cache cleanup into a single `RUN` layer (e.g., `apt-get update && apt-get install -y --no-install-recommends ... && rm -rf /var/lib/apt/lists/*`).

---

## 3. Build Context & Secrets Management

- **Harden `.dockerignore`**: Exclude `.git`, `.env*`, build artifacts, test suites, local caches, and credentials from the build context.
- **Zero Secrets in Layers**: Never inject secrets, keys, or tokens via `ENV`, `ARG`, Dockerfile labels, or committed files.
- **Secret Injection**:
  - _Build-time_: Use BuildKit secret mounts (`--mount=type=secret`).
  - _Runtime_: Inject via orchestrator/platform secrets or environment stores at launch.
- **Explicit Artifact Copying**: Copy only required output files and dependencies into downstream stages.

---

## 4. Runtime & Process Lifecycle

- **Exec/JSON Syntax**: Always use the exec form for `ENTRYPOINT` and `CMD` (e.g., `CMD ["executable", "param1"]`) to ensure standard Linux signals (`SIGTERM`, `SIGINT`) propagate directly to the application process.
- **Process Model**: Run one primary process per container. If using an entrypoint script wrapper, terminate with `exec "$@"` to hand over PID 1.
- **Logging**: Emit application logs directly to `stdout` and `stderr`.
- **Health Verification**:
  - Define container-level `HEALTHCHECK` or orchestrator probes (liveness/readiness) against real application endpoints.
  - Avoid injecting heavy diagnostic CLI utilities (e.g., `curl`, `wget`) into the runtime layer solely for health checking if lighter alternatives exist.
- **Port Documentation**: Use `EXPOSE` solely as documentation; it does not publish ports or configure firewall policy.

---

## 5. Validation, Supply Chain & CI/CD

- **Static Analysis**: Lint the Dockerfile with tools like `hadolint` and run `docker buildx build --check .` in CI.
- **Vulnerability & Secret Scanning**: Scan images prior to deployment using scanners (e.g., `trivy`) to detect CVEs, secrets, and misconfigurations.
- **Supply Chain Security**:
  - Generate an SBOM (Software Bill of Materials) and build provenance attestations.
  - Sign final container artifacts (e.g., via Cosign) and enforce signature verification policies at deployment.
  - Deploy workloads pinned by immutable digest rather than floating tags.
- **Honest Reporting**: Document concrete checks executed (linting, build verification, runtime smoke tests) and explicitly report any unverified risks or omitted validations.

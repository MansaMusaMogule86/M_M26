# Prompt 09: Artifacts, Memory and Learning

Apply the operating contract. Build a versioned workspace for mission outputs and a governed learning loop.

## Artifact workspace

Support code, documents, research, images, previews, plans, migrations, test reports, deployment reports and generated files. Every artifact tracks author, mission, project, organization, version, status, verification, approval, created/modified time and provenance.

Actions: preview, edit where safe, compare versions, approve, reject, download, attach to project, send to a Mogul, save approved knowledge to memory and deploy only when authorized.

Implement `/artifacts`, `/artifacts/[id]`, `/artifacts/[id]/versions` and `/artifacts/[id]/activity`, plus the Command artifact route. Enforce tenant-safe storage paths and signed access. Validate file names, MIME types, sizes and authorization. Scan or quarantine risky uploads where infrastructure permits.

## Memory

Separate ephemeral mission context, project knowledge, organization knowledge and founder-approved durable memory. Record source, scope, confidence, sensitivity, retention, creator and approval. Agents must not write unverified conclusions into durable memory automatically. Support correction, expiration and deletion subject to governance.

## Learning loop

Implement Prediction → Decision → Execution → Actual Result → Variance → Lesson. Store the prediction and assumptions at decision time so later edits cannot rewrite history. Connect actual outcomes to mission and business evidence. Lessons remain reviewable and must not silently alter agent permissions or core instructions.

## Exit gate

The phase passes when artifacts are versioned and access-controlled, approved memory is distinguishable from raw context, and at least one Future Branch or mission demonstrates a persisted prediction-versus-actual comparison.


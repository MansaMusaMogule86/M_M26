'use client';
import { useState } from 'react';
import { ModulePage } from '@/components/module-page';
export default function Page() {
  const [mode, setMode] = useState('website');
  return (
    <ModulePage
      eyebrow="Business intake"
      title="Mansa Command Audit"
      description="Discover a company from public evidence, manual calibration, or connected systems, then create a draft Company Twin and first missions."
    >
      <section className="audit-card">
        <div className="tabs">
          <button className={mode === 'website' ? 'active' : ''} onClick={() => setMode('website')}>
            Scan Website
          </button>
          <button className={mode === 'manual' ? 'active' : ''} onClick={() => setMode('manual')}>
            Manual Calibration
          </button>
          <button className={mode === 'connected' ? 'active' : ''} onClick={() => setMode('connected')}>
            Connect Systems
          </button>
        </div>
        <div className="form-grid">
          <input
            placeholder={
              mode === 'website' ? 'https://company.com' : 'Company information or connection reference'
            }
          />
          <button>Start audit</button>
        </div>
        <p style={{ color: 'var(--muted)', lineHeight: 1.7 }}>
          Results are labeled observed, inferred, connected, or founder-confirmed. Revenue, traffic, security,
          and runway are never fabricated from a public website.
        </p>
      </section>
    </ModulePage>
  );
}

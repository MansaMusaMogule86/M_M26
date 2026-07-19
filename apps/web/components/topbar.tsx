export function Topbar() {
  return (
    <header className="topbar">
      <div>
        <span className="eyebrow">Mansa Moguls</span>
        <strong>Command Network</strong>
      </div>
      <div className="topbar-actions">
        <kbd>⌘ K</kbd>
        <span className="status-pill">Controlled mode</span>
        <div className="avatar">MM</div>
      </div>
    </header>
  );
}

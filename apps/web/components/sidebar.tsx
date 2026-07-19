import Link from 'next/link';
import { navigation } from '@/lib/navigation';

export function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark">M</span>
        <div>
          <strong>MOGULS OS</strong>
          <small>Mansa Command</small>
        </div>
      </div>
      <nav>
        {navigation.map((group) => (
          <section key={group.label} className="nav-group">
            <p>{group.label}</p>
            {group.items.map(([label, href]) => (
              <Link key={href} href={href}>
                {label}
              </Link>
            ))}
          </section>
        ))}
      </nav>
      <div className="sidebar-footer">
        <span className="status-dot" /> Local foundation
      </div>
    </aside>
  );
}

import { ModulePage } from '@/components/module-page';
const projects = [
  ['MOGULS OS Platform', 'Owned venture', 'Active', 'Musa, Sankore, Gbara'],
  ['NightOps OS Platform', 'Owned venture', 'Active', 'Sankore, Kankou, Niani'],
  ['Client portfolio import', 'Client systems', 'Planning', 'Musa, Dendi, Segou'],
];
export default function Page() {
  return (
    <ModulePage
      eyebrow="Portfolio Universe"
      title="Every company and project in one network"
      description="Track owned ventures, client companies, internal systems, commercial value, technical state, assigned Moguls, and the next mission."
    >
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Project</th>
              <th>Type</th>
              <th>Status</th>
              <th>Assigned Moguls</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((r) => (
              <tr key={r[0]}>
                {r.map((v, i) => (
                  <td key={v}>{i === 0 ? <strong>{v}</strong> : v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ModulePage>
  );
}

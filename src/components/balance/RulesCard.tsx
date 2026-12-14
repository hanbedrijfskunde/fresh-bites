const ROWS = [
  { label: 'Bezit (activa)', up: 'debet', down: 'credit' },
  { label: 'Schulden', up: 'credit', down: 'debet' },
  { label: 'Eigen vermogen', up: 'credit', down: 'debet' },
];

export function RulesCard() {
  return (
    <div className="flex flex-col gap-4 text-ink">
      <table className="w-full table-fixed border-collapse text-left">
        <thead>
          <tr>
            <td className="w-[38%]" />
            <th scope="col" className="border-b-2 border-bamboo px-2 py-2 font-medium">
              Neemt toe
            </th>
            <th scope="col" className="border-b-2 border-bamboo px-2 py-2 font-medium">
              Neemt af
            </th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.label}>
              <th scope="row" className="border-b border-bamboo/40 px-2 py-2 text-left font-medium">
                {row.label}
              </th>
              <td className="border-b border-bamboo/40 px-2 py-2">{row.up}</td>
              <td className="border-b border-bamboo/40 px-2 py-2">{row.down}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Opbrengsten en kosten zijn hulprekeningen van het eigen vermogen. Op de balans komen ze samen in{' '}
        <strong>Resultaat vandaag</strong>. Een opbrengst maakt het resultaat hoger (credit), een kostenpost maakt het
        lager (debet).
      </p>
    </div>
  );
}

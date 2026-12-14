/** + = the post increases, -/- = it decreases, * = no mutation on that side. */
type Change = '+' | '-/-' | '*';

const MEANING: Record<Change, string> = {
  '+': 'neemt toe',
  '-/-': 'neemt af',
  '*': 'geen mutatie mogelijk',
};

const ROWS: { label: string; debet: Change; credit: Change }[] = [
  { label: 'Bezit (activa)', debet: '+', credit: '-/-' },
  { label: 'Schulden', debet: '-/-', credit: '+' },
  { label: 'Eigen vermogen', debet: '-/-', credit: '+' },
  { label: 'Kosten', debet: '+', credit: '*' },
  { label: 'Opbrengsten (omzet)', debet: '*', credit: '+' },
];

/** The symbol is visible; screen readers hear its meaning instead. */
function ChangeCell({ change }: { change: Change }) {
  return (
    <td
      className={`border-b border-bamboo/40 px-2 py-2 text-center font-semibold tabular-nums ${
        change === '*' ? 'text-gray-600' : ''
      }`}
    >
      <span aria-hidden="true">{change}</span>
      <span className="sr-only">{MEANING[change]}</span>
    </td>
  );
}

export function RulesCard() {
  return (
    <div className="flex flex-col gap-4 text-ink">
      <div className="flex flex-col gap-2">
        <table className="w-full table-fixed border-collapse text-left">
          <thead>
            <tr>
              <td className="w-[46%]" />
              <th
                scope="col"
                className="border-b-2 border-bamboo px-2 py-2 text-center font-medium"
              >
                Debet
              </th>
              <th
                scope="col"
                className="border-b-2 border-bamboo px-2 py-2 text-center font-medium"
              >
                Credit
              </th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.label}>
                <th
                  scope="row"
                  className="border-b border-bamboo/40 px-2 py-2 text-left font-medium"
                >
                  {row.label}
                </th>
                <ChangeCell change={row.debet} />
                <ChangeCell change={row.credit} />
              </tr>
            ))}
          </tbody>
        </table>
        <p aria-hidden="true" className="flex flex-wrap gap-x-4 px-2 text-sm text-gray-700">
          {(Object.keys(MEANING) as Change[]).map((change) => (
            <span key={change}>
              <strong>{change}</strong> {MEANING[change]}
            </span>
          ))}
        </p>
      </div>
      <p>
        Opbrengsten en kosten zijn hulprekeningen van het eigen vermogen. Op de balans komen ze
        samen in <strong>Resultaat vandaag</strong>. Een opbrengst maakt het resultaat hoger
        (credit), een kostenpost maakt het lager (debet).
      </p>
    </div>
  );
}

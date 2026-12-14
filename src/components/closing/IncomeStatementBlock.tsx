import { IncomeStatementTable } from '@/components/balance/IncomeStatementTable';
import type { DayClosing } from '@/types';

export function IncomeStatementBlock({ day }: { day: DayClosing }) {
  return <IncomeStatementTable statement={day.incomeStatement} />;
}

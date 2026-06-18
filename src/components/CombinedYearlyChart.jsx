import { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import useChartReady from '../hooks/useChartReady';

const MONTH_SHORT = ['Sau', 'Vas', 'Kov', 'Bal', 'Geg', 'Bir', 'Lie', 'Rgp', 'Rgs', 'Spa', 'Lap', 'Grd'];

function fmt(n) {
  return Math.round(n).toLocaleString('lt-LT');
}

// Same shape as the per-tracker chart, but sums every tracker's entries
// for each calendar month — this is the "everything combined" view for
// the dashboard.
function buildCombinedYearData(trackers, year) {
  const rows = [];
  for (let m = 1; m <= 12; m++) {
    const key = `${year}-${String(m).padStart(2, '0')}`;
    let received = 0;
    let missing = 0;
    for (const tracker of trackers) {
      const entry = tracker.entries.find((e) => e.month === key);
      if (entry) {
        received += entry.receivedAmount;
        missing += Math.max(0, entry.expectedAmount - entry.receivedAmount);
      }
    }
    rows.push({ month: MONTH_SHORT[m - 1], Gauta: received, Trūksta: missing });
  }
  return rows;
}

export default function CombinedYearlyChart({ trackers }) {
  const chartReady = useChartReady();

  const years = useMemo(() => {
    const set = new Set();
    for (const t of trackers) {
      for (const e of t.entries) set.add(e.month.slice(0, 4));
    }
    set.add(String(new Date().getFullYear()));
    return [...set].sort();
  }, [trackers]);

  const [year, setYear] = useState(years[years.length - 1]);

  const data = useMemo(() => buildCombinedYearData(trackers, year), [trackers, year]);
  const yearTotal = useMemo(() => {
    const received = data.reduce((s, d) => s + d.Gauta, 0);
    const missing = data.reduce((s, d) => s + d.Trūksta, 0);
    return { received, missing };
  }, [data]);

  const hasAnyData = data.some((d) => d.Gauta > 0 || d.Trūksta > 0);
  if (!hasAnyData && years.length <= 1) return null;

  return (
    <div className="yearly-chart">
      <div className="yearly-chart__head">
        <span className="yearly-chart__title">Visi sekikliai · metų apžvalga</span>
        {years.length > 1 && (
          <div className="year-switcher">
            {years.map((y) => (
              <button
                key={y}
                className={y === year ? 'year-switcher__btn year-switcher__btn--active' : 'year-switcher__btn'}
                onClick={() => setYear(y)}
              >
                {y}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="yearly-chart__totals">
        <span className="yearly-chart__total-item yearly-chart__total-item--ok mono-num">
          {fmt(yearTotal.received)} €
        </span>
        {yearTotal.missing > 0.5 && (
          <span className="yearly-chart__total-item yearly-chart__total-item--bad mono-num">
            −{fmt(yearTotal.missing)} €
          </span>
        )}
      </div>

      <div className="yearly-chart__canvas">
        {chartReady ? (
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={data} margin={{ top: 4, right: 4, left: 4, bottom: 0 }} barCategoryGap="20%">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fill: 'var(--text-dim)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                axisLine={{ stroke: 'var(--border)' }}
                tickLine={false}
              />
              <YAxis hide />
              <Tooltip
                formatter={(v, name) => [`${fmt(v)} €`, name]}
                contentStyle={{
                  background: 'var(--surface-raised)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: 8,
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12,
                }}
                labelStyle={{ color: 'var(--text)' }}
                cursor={{ fill: 'var(--green-wash)' }}
              />
              <Bar dataKey="Gauta" stackId="s" fill="var(--green)" radius={[0, 0, 0, 0]} isAnimationActive={false} />
              <Bar dataKey="Trūksta" stackId="s" fill="var(--red)" radius={[3, 3, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ height: 180 }} />
        )}
      </div>

      <div className="yearly-chart__legend">
        <span><i style={{ background: 'var(--green)' }} />Gauta</span>
        <span><i style={{ background: 'var(--red)' }} />Trūksta</span>
      </div>
    </div>
  );
}

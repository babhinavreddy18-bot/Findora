import { Printer, CheckCircle2 } from 'lucide-react';
import { Button } from './Button';

interface PickupQrPassProps {
  code: string;
  itemName: string;
  claimantName: string;
  location?: string;
}

function buildMatrix(seed: string, size = 15): boolean[][] {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const grid: boolean[][] = Array.from({ length: size }, () =>
    Array(size).fill(false)
  );

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const isBorder = r === 0 || r === 4 || c === 0 || c === 4;
        const isCenter = r === 2 && c === 2;
        grid[r0 + r][c0 + c] = isBorder || isCenter;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 5);
  drawFinder(size - 5, 0);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inFinder =
        (r < 6 && c < 6) ||
        (r < 6 && c >= size - 6) ||
        (r >= size - 6 && c < 6);
      if (inFinder) continue;
      hash = Math.imul(hash ^ (r * 31 + c), 16777619);
      grid[r][c] = (hash & 1) === 1;
    }
  }

  return grid;
}

export function PickupQrPass({
  code,
  itemName,
  claimantName,
  location = 'Campus Lost & Found Desk',
}: PickupQrPassProps) {
  const matrix = buildMatrix(`${code}-${itemName}`);
  const size = matrix.length;

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-[#C6F432]/40 bg-[#C6F432]/[0.07] p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        {/* Crisp SVG QR Pass */}
        <div className="shrink-0 rounded-xl bg-white p-2 shadow-md">
          <svg
            width="76"
            height="76"
            viewBox={`0 0 ${size} ${size}`}
            role="img"
            aria-label={`Pickup QR code ${code}`}
          >
            <rect width={size} height={size} fill="#FFFFFF" />
            {matrix.map((row, r) =>
              row.map((on, c) =>
                on ? (
                  <rect
                    key={`${r}-${c}`}
                    x={c}
                    y={r}
                    width={1}
                    height={1}
                    fill="#0B0B0C"
                  />
                ) : null
              )
            )}
          </svg>
        </div>

        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C6F432]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Verified Pickup Pass
          </div>
          <p className="mt-1 font-mono text-lg font-bold tracking-wider text-white">
            {code}
          </p>
          <p className="mt-0.5 text-xs text-zinc-300 truncate">
            {itemName} · {claimantName}
          </p>
          <p className="text-[11px] text-zinc-400 truncate">{location}</p>
        </div>
      </div>

      <Button
        size="sm"
        variant="secondary"
        onClick={() => window.print()}
        className="shrink-0"
      >
        <Printer className="h-3.5 w-3.5" />
        Print Pass
      </Button>
    </div>
  );
}

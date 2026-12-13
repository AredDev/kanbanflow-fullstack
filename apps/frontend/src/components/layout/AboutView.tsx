'use client';

import { Activity, Database, Layers, RefreshCw, ShieldCheck } from 'lucide-react';
import { useKanbanStore } from '@/store/useKanbanStore';

export function AboutView() {
  const health = useKanbanStore((state) => state.health);
  const fetchHealth = useKanbanStore((state) => state.fetchHealth);
  const tasks = useKanbanStore((state) => state.tasks);
  const users = useKanbanStore((state) => state.users);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <section className="rounded-2xl border border-[#E8EAF0] bg-white p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Activity className="h-5 w-5 text-[#635BFF]" />
            <h2 className="text-base font-semibold text-[#171923]">
              État du service API
            </h2>
          </div>
          <button
            type="button"
            onClick={() => void fetchHealth()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8EAF0] px-3 py-1.5 text-xs font-medium text-[#171923] transition-colors hover:bg-[#F7F8FC]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Vérifier
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm">
          <div className="flex items-center justify-between rounded-xl bg-[#F7F8FC] px-4 py-3">
            <span className="text-[#737B8C]">Endpoint Health</span>
            <code className="font-mono text-xs text-[#171923]">GET /health</code>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-[#F7F8FC] px-4 py-3">
            <span className="text-[#737B8C]">Statut</span>
            <span
              className={`font-semibold ${
                health?.status === 'ok' ? 'text-[#16A36A]' : 'text-[#E05252]'
              }`}
            >
              {health?.status === 'ok' ? 'Opérationnel (ok)' : 'Indisponible'}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-[#F7F8FC] px-4 py-3">
            <span className="text-[#737B8C]">Référence</span>
            <code className="font-mono text-xs font-semibold text-[#635BFF]">
              {health?.ref ?? '—'}
            </code>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#E8EAF0] bg-white p-6">
        <div className="flex items-center gap-2.5">
          <Layers className="h-5 w-5 text-[#635BFF]" />
          <h2 className="text-base font-semibold text-[#171923]">
            Architecture & Stack
          </h2>
        </div>

        <ul className="mt-4 space-y-3 text-sm text-[#525866]">
          <li className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#16A36A]" />
            <span>
              <strong>Frontend :</strong> Next.js 15 (App Router), React 19,
              TypeScript, Tailwind CSS, Zustand (sélecteurs + optimistic update).
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#16A36A]" />
            <span>
              <strong>Backend :</strong> NestJS 11, API REST typée avec DTOs
              class-validator et gestion centralisée des exceptions.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-[#635BFF]" />
            <span>
              <strong>Base de données :</strong> Prisma ORM + SQLite ({tasks.length}{' '}
              tâches, {users.length} membres enregistrés).
            </span>
          </li>
        </ul>
      </section>
    </div>
  );
}

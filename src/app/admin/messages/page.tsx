import { getI18n } from '@/i18n';
import { prisma } from '@/lib/prisma';
import { AdminCard, AdminTable } from '@/components/AdminTable';
import { markMessageHandledAction } from '@/actions/admin';
import { formatDate, cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminMessagesPage() {
  const { t, locale } = await getI18n();

  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  return (
    <AdminCard title={`${t.admin.nav.messages} (${messages.length})`}>
      <AdminTable
        headers={[t.common.name, t.common.subject, t.common.message, t.common.status, t.common.actions]}
        empty={t.common.noResults}
      >
        {messages.map((message) => (
          <tr key={message.id} className="transition hover:bg-ink-50/60">
            <td className="px-5 py-3.5">
              <p className="font-medium text-ink-900">{message.name}</p>
              <a href={`mailto:${message.email}`} className="text-xs text-brand-600 hover:underline">
                {message.email}
              </a>
              <p className="mt-0.5 text-xs text-ink-400">
                {formatDate(message.createdAt, locale)}
              </p>
            </td>
            <td className="px-5 py-3.5 text-ink-700">{message.subject}</td>
            <td className="max-w-md px-5 py-3.5 text-sm text-ink-600">{message.message}</td>
            <td className="px-5 py-3.5">
              <span
                className={cn(
                  'badge',
                  message.handled ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700',
                )}
              >
                {message.handled ? t.common.completed : t.common.inProgress}
              </span>
            </td>
            <td className="px-5 py-3.5 text-end">
              <form action={markMessageHandledAction} className="inline-flex">
                <input type="hidden" name="id" value={message.id} />
                <button type="submit" className="btn-secondary btn-sm px-2.5 py-1.5 text-xs">
                  {message.handled ? t.common.inProgress : t.common.completed}
                </button>
              </form>
            </td>
          </tr>
        ))}
      </AdminTable>
    </AdminCard>
  );
}

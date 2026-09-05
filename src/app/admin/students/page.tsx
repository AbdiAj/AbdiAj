import { getI18n } from '@/i18n';
import { prisma } from '@/lib/prisma';
import { AdminCard, AdminTable } from '@/components/AdminTable';
import { setUserRoleAction, deleteUserAction } from '@/actions/admin';
import ConfirmSubmit from '@/components/ConfirmSubmit';
import Avatar from '@/components/Avatar';
import { getSession } from '@/lib/auth';
import { formatDate, cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminStudentsPage() {
  const { t, locale } = await getI18n();
  const session = await getSession();

  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { enrollments: true, certificates: true } },
    },
  });

  return (
    <AdminCard title={`${t.admin.nav.students} (${users.length})`}>
      <AdminTable
        headers={[
          t.common.name,
          'Role',
          t.admin.stats.enrollments,
          t.admin.stats.certificates,
          t.common.date,
          t.common.actions,
        ]}
      >
        {users.map((user) => (
          <tr key={user.id} className="transition hover:bg-ink-50/60">
            <td className="px-5 py-3.5">
              <div className="flex items-center gap-3">
                <Avatar name={user.name} src={user.avatarUrl} size={34} />
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink-900">{user.name}</p>
                  <p className="truncate text-xs text-ink-400">{user.email}</p>
                </div>
              </div>
            </td>
            <td className="px-5 py-3.5">
              <span
                className={cn(
                  'badge',
                  user.role === 'ADMIN'
                    ? 'bg-ink-900 text-white'
                    : user.role === 'INSTRUCTOR'
                      ? 'bg-brand-50 text-brand-700'
                      : 'bg-ink-100 text-ink-600',
                )}
              >
                {user.role}
              </span>
            </td>
            <td className="px-5 py-3.5 tabular-nums text-ink-700">{user._count.enrollments}</td>
            <td className="px-5 py-3.5 tabular-nums text-ink-700">{user._count.certificates}</td>
            <td className="px-5 py-3.5 text-xs text-ink-500">
              {formatDate(user.createdAt, locale)}
            </td>
            <td className="px-5 py-3.5">
              <div className="flex items-center justify-end gap-2">
                {user.id !== session?.userId && (
                  <>
                    <form action={setUserRoleAction} className="flex items-center gap-1.5">
                      <input type="hidden" name="id" value={user.id} />
                      <label htmlFor={`role-${user.id}`} className="sr-only">
                        Role
                      </label>
                      <select
                        id={`role-${user.id}`}
                        name="role"
                        defaultValue={user.role}
                        className="rounded-lg border border-ink-200 px-2 py-1.5 text-xs"
                      >
                        <option value="STUDENT">STUDENT</option>
                        <option value="INSTRUCTOR">INSTRUCTOR</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                      <button type="submit" className="btn-secondary btn-sm px-2.5 py-1.5 text-xs">
                        {t.common.save}
                      </button>
                    </form>
                    <form action={deleteUserAction}>
                      <input type="hidden" name="id" value={user.id} />
                      <ConfirmSubmit message={t.admin.confirmDelete} label={t.common.delete} />
                    </form>
                  </>
                )}
              </div>
            </td>
          </tr>
        ))}
      </AdminTable>
    </AdminCard>
  );
}

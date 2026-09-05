import { getI18n } from '@/i18n';
import { requireUser } from '@/lib/auth';
import { ProfileForm, PasswordForm } from '@/components/ProfileForms';
import Avatar from '@/components/Avatar';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const user = await requireUser('/login?next=/dashboard/profile');
  const { t, locale } = await getI18n();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
        <Avatar name={user.name} src={user.avatarUrl} size={64} className="ring-4 ring-brand-50" />
        <div className="min-w-0">
          <p className="truncate text-lg font-bold">{user.name}</p>
          <p className="truncate text-sm text-ink-500">{user.email}</p>
          <p className="mt-1 text-xs text-ink-400">
            {t.common.date}: {formatDate(user.createdAt, locale)}
          </p>
        </div>
      </div>

      <ProfileForm
        user={{
          name: user.name,
          email: user.email,
          bio: user.bio,
          phone: user.phone,
          country: user.country,
        }}
        strings={{
          accountDetails: t.dashboard.accountDetails,
          name: t.common.name,
          email: t.common.email,
          phone: t.common.phone,
          country: t.contact.location,
          bio: t.instructors.about,
          save: t.common.save,
          saving: t.common.saving,
        }}
      />

      <PasswordForm
        strings={{
          changePassword: t.dashboard.changePassword,
          currentPassword: t.dashboard.currentPassword,
          newPassword: t.dashboard.newPassword,
          confirmPassword: t.common.confirmPassword,
          save: t.common.save,
          saving: t.common.saving,
          showPassword: t.auth.showPassword,
          hidePassword: t.auth.hidePassword,
        }}
      />
    </div>
  );
}

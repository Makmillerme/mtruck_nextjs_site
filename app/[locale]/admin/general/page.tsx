import SiteSettingsForm from "@/components/admin/general/site-settings-form";
import { getSiteSettings } from "@/lib/site/settings";
import { getAdminUser } from "@/utils/session";

export const dynamic = "force-dynamic";

async function AdminGeneralPage() {
  await getAdminUser();
  const settings = await getSiteSettings();

  return (
    <section className="grid w-full min-w-0 grid-cols-1 gap-6">
      <SiteSettingsForm settings={settings} />
    </section>
  );
}

export default AdminGeneralPage;

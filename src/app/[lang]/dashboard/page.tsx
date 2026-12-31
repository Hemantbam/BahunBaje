import { Bookings } from "@/components/Bookings";
import { PageTitle } from "@/components/ui";
import { T } from "@/lib/i18n";
import { getI18n, pageMeta, PRIVATE } from "@/lib/server-i18n";

export const generateMetadata = pageMeta(T("My bookings", "मेरा बुकिङ"), T("Your bookings and saved priests.", "तपाईंका बुकिङ र सुरक्षित पण्डित।"), PRIVATE);

export default async function Dashboard() {
  const { t } = await getI18n();
  return (
    <>
      <PageTitle title={t("My bookings", "मेरा बुकिङ")} seed="dashboard">{t("Kept on this device until accounts open.", "खाता सुविधा नआएसम्म यही यन्त्रमा रहन्छ।")}</PageTitle>
      <div className="wrap py-12"><Bookings /></div>
    </>
  );
}

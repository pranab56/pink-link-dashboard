import LegalManagementPage from "@/components/main/settings/LegalManagementPage";

export default function PrivacyPage() {
  return (
    <LegalManagementPage
      title="Privacy Policy"
      displayTitle="Get Privacy Policy"
      subtitle="Last updated: 2024-02-15"
      documentName="privacyPolicy"
      initialContent={`<h1>Privacy Policy</h1><p>Your privacy is important to us. We collect only necessary data to improve our services.</p><ul><li>We do not sell your data</li><li>We use secure storage</li></ul>`}
    />
  );
}
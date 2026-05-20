import LegalManagementPage from "@/components/main/settings/LegalManagementPage";

export default function TermsPage() {
  return (
    <LegalManagementPage
      title="Terms of Service"
      displayTitle="Get Terms of Service"
      subtitle="Last updated: 2024-02-15"
      documentName="termsOfService"
      initialContent={`<h1>Terms of Service</h1><p>By using this platform, you agree to the following terms:</p><ol><li>Do not misuse the service</li><li>Respect other users</li><li>Follow applicable laws</li></ol>`}
    />
  );
}
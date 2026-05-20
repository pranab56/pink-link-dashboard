import LegalManagementPage from "@/components/main/settings/LegalManagementPage";

export default function AboutPage() {
  return (
    <LegalManagementPage
      title="About Us"
      displayTitle="About Us"
      subtitle="Last updated: 2024-02-18"
      documentName="aboutUs"
      initialContent={`<h1>About Us</h1><p>EventFlow is a modern platform designed to simplify event planning and collaboration.</p><p>Our mission is to make organizing events fast and efficient.</p>`}
    />
  );
}
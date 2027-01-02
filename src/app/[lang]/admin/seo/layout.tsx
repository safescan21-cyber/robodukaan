import { SeoTabs } from "@/components/admin/seo/SeoTabs";

// Admin → SEO: Products, Pages, Posts and Settings. Inside the admin layout, so admins only.
export default function SeoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">SEO</h1>
      <SeoTabs />
      {children}
    </div>
  );
}

import "@fontsource-variable/manrope";
import "./globals.css";
import Shell from "@/components/Shell";
export const metadata = {
  title: { default: "FixItNow — Home services", template: "%s | FixItNow" },
  description:
    "Browse local home services, compare technician profiles and book available time slots in Bangladesh.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}

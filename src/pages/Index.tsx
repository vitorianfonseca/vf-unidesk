import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { WelcomeHero } from "@/components/dashboard/WelcomeHero";
import { CoursesSection } from "@/components/dashboard/CoursesSection";
import { ExamsTable } from "@/components/dashboard/ExamsTable";

const Index = () => {
  return (
    <DashboardLayout>
      <WelcomeHero />
      <CoursesSection />
      <ExamsTable />
    </DashboardLayout>
  );
};

export default Index;

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { WelcomeHero } from "@/components/dashboard/WelcomeHero";
import { CoursesSection } from "@/components/dashboard/CoursesSection";
import { ExamsTable } from "@/components/dashboard/ExamsTable";
import { AssignmentsTable } from "@/components/dashboard/AssignmentsTable";

const Index = () => {
  return (
    <DashboardLayout>
      <WelcomeHero />
      <CoursesSection />
      <ExamsTable />
      <AssignmentsTable />
    </DashboardLayout>
  );
};

export default Index;

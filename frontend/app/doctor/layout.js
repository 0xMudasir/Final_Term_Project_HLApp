import DashboardLayout from '@/components/DashboardLayout';

export default function DoctorLayout({ children }) {
  return <DashboardLayout role="doctor">{children}</DashboardLayout>;
}

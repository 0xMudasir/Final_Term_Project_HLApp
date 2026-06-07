import DashboardLayout from '@/components/DashboardLayout';

export default function PatientLayout({ children }) {
  return <DashboardLayout role="patient">{children}</DashboardLayout>;
}

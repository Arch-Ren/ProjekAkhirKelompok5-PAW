import BarangTemuanDashboardTable from '@/Components/BarangTemuanDashboardTable';
import MainLayout from '@/Layouts/MainLayout';

export default function Dashboard({
    barangTemuan,
    lokasiOptions = [],
    filters = { q: '', lokasi: '' },
}) {
    return (
        <MainLayout title="Dashboard">
            <BarangTemuanDashboardTable
                baseUrl="/dashboard"
                barangTemuan={barangTemuan}
                lokasiOptions={lokasiOptions}
                filters={filters}
            />
        </MainLayout>
    );
}

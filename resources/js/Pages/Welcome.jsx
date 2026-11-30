import BarangTemuanDashboardTable from '@/Components/BarangTemuanDashboardTable';
import MainLayout from '@/Layouts/MainLayout';

export default function Welcome({
    barangTemuan,
    lokasiOptions = [],
    filters = { q: '', lokasi: '' },
}) {
    return (
        <MainLayout title="Dashboard">
            <BarangTemuanDashboardTable
                baseUrl="/"
                barangTemuan={barangTemuan}
                lokasiOptions={lokasiOptions}
                filters={filters}
            />
        </MainLayout>
    );
}

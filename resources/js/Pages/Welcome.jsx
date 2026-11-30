import MainLayout from '@/Layouts/MainLayout';
import LaravelLogo from '@/Components/LaravelLogo';

export default function Welcome() {
    return (
        <MainLayout title="Dashboard">
            <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col items-center justify-center px-4 py-8 text-center sm:px-6 lg:px-8 xl:px-6 2xl:px-8">
                <div className="relative flex flex-col items-center gap-5">
                    <div className="rounded-2xl border border-[#313244] bg-[#181825] p-6 shadow-xl shadow-[#11111b]/50">
                        <LaravelLogo className="h-16 w-auto text-[#f38ba8]" />
                    </div>

                    <p className="text-lg font-medium tracking-wide text-[#cdd6f4]">
                        anda sekarang di dashboard
                    </p>
                </div>
            </div>
        </MainLayout>
    );
}
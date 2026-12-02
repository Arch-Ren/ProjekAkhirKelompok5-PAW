import { Head, usePage } from '@inertiajs/react';
import Navbar from '@/Components/NavBar';

export default function MainLayout({ title, children }) {
    const { flash } = usePage().props;

    return (
        <>
            {title && <Head title={title} />}

            <div className="flex min-h-screen min-w-[320px] flex-col bg-[#eff1f5] text-[#1e1e2e] transition-colors duration-200 selection:bg-[#1e66f5] selection:text-white dark:bg-[#111111] dark:text-[#f5f5f5] dark:selection:bg-[#ff9e64] dark:selection:text-[#090909] print:min-w-0 print:bg-white print:text-gray-900">
                {/* Navbar dari file tersendiri */}
                <Navbar />

                {/* Flash message sukses & error */}
                {flash?.success && (
                    <div className="mx-auto mt-4 w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 xl:px-6 2xl:px-8 print:hidden">
                        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:border-[#a6e3a1]/30 dark:bg-[#a6e3a1]/10 dark:text-[#a6e3a1]">
                            {flash.success}
                        </div>
                    </div>
                )}

                {flash?.error && (
                    <div className="mx-auto mt-4 w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 xl:px-6 2xl:px-8 print:hidden">
                        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:border-[#f38ba8]/30 dark:bg-[#f38ba8]/10 dark:text-[#f38ba8]">
                            {flash.error}
                        </div>
                    </div>
                )}

                {/* Elemen halaman yang dipanggil */}
                <main className="flex flex-1 flex-col pb-12 pt-4 sm:pb-16 sm:pt-6 print:p-0">
                    {children}
                </main>
            </div>
        </>
    );
}
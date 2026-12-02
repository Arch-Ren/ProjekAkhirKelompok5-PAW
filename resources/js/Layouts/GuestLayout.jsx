import ApplicationLogo from '@/Components/ApplicationLogo';
import ThemeToggle from '@/Components/ThemeToggle';
import { Link } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    return (
        <div className="relative flex min-h-screen min-w-[320px] flex-col items-center bg-[#eff1f5] px-4 pt-6 text-[#1e1e2e] transition-colors duration-200 sm:justify-center sm:pt-0 dark:bg-[#111111] dark:text-[#f5f5f5]">
            <div className="fixed right-4 top-4 sm:right-6 sm:top-6">
                <ThemeToggle />
            </div>

            <div>
                <Link href="/">
                    <ApplicationLogo className="h-20 w-20 fill-current text-[#e11d48] dark:text-[#f38ba8]" />
                </Link>
            </div>

            <div className="mt-6 w-full overflow-hidden rounded-xl border border-[#ccd0da] bg-white px-6 py-5 shadow-xl shadow-slate-900/5 transition-colors duration-200 sm:max-w-md dark:border-[#2a2a2a] dark:bg-[#1b1b1b] dark:shadow-[#090909]/50">
                {children}
            </div>
        </div>
    );
}

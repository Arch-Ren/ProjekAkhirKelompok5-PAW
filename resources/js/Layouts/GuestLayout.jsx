import ApplicationLogo from '@/Components/ApplicationLogo';
import ThemeToggle from '@/Components/ThemeToggle';
import { Link } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    return (
        <div className="relative isolate flex min-h-screen min-w-[320px] flex-col items-center px-4 pt-6 text-[#1e1e2e] transition-colors duration-200 sm:justify-center sm:pt-0 dark:text-[#f5f5f5]">
            <div
                aria-hidden="true"
                className="glass-canvas pointer-events-none fixed inset-0 -z-10 transition-colors duration-300"
            />

            <div className="fixed right-4 top-4 sm:right-6 sm:top-6">
                <ThemeToggle />
            </div>

            <div>
                <Link href="/">
                    <ApplicationLogo className="h-20 w-20 fill-current text-[#e11d48] dark:text-[#f38ba8]" />
                </Link>
            </div>

            <div className="glass-surface mt-6 w-full overflow-hidden rounded-2xl border px-6 py-5 transition-colors duration-200 sm:max-w-md">
                {children}
            </div>
        </div>
    );
}

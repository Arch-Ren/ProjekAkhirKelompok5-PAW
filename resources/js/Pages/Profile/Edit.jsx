import { Link } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit({ mustVerifyEmail, status }) {
    return (
        <MainLayout title="Profil Admin">
            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                {/* Header Halaman */}
                <div>
                    <Link
                        href={route('dashboard')}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#ccd0da] bg-white px-3.5 py-2 text-sm font-medium text-[#1e1e2e] shadow-sm transition hover:border-[#1e66f5]/50 hover:bg-[#dbeafe] hover:text-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/40 dark:border-[#3f3f3f] dark:bg-[#1b1b1b] dark:text-[#f5f5f5] dark:hover:border-[#ff9e64]/60 dark:hover:bg-[#2a2a2a] dark:hover:text-[#ff9e64] dark:focus:ring-[#ff9e64]/40"
                    >
                        <svg
                            className="h-4 w-4 shrink-0"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={2}
                            stroke="currentColor"
                            aria-hidden="true"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"
                            />
                        </svg>
                        <span>Kembali ke Dashboard</span>
                    </Link>

                    <h1 className="mt-4 text-xl font-bold tracking-tight text-[#1e1e2e] sm:text-2xl dark:text-[#f5f5f5]">
                        Profil Admin
                    </h1>
                    <p className="mt-1 text-sm text-[#5c5f77] dark:text-[#a3a3a3]">
                        Kelola data diri dan keamanan kata sandi akun petugas
                        keamanan yang sedang digunakan.
                    </p>
                </div>

                {/* Data Diri */}
                <div className="rounded-2xl border border-[#ccd0da] bg-white p-5 shadow-xl shadow-slate-900/5 transition-colors duration-200 sm:p-6 dark:border-[#2a2a2a] dark:bg-[#1b1b1b] dark:shadow-[#090909]/40">
                    <UpdateProfileInformationForm
                        mustVerifyEmail={mustVerifyEmail}
                        status={status}
                        className="max-w-xl"
                    />
                </div>

                {/* Ubah Kata Sandi */}
                <div className="rounded-2xl border border-[#ccd0da] bg-white p-5 shadow-xl shadow-slate-900/5 transition-colors duration-200 sm:p-6 dark:border-[#2a2a2a] dark:bg-[#1b1b1b] dark:shadow-[#090909]/40">
                    <UpdatePasswordForm className="max-w-xl" />
                </div>

                {/* Informasi Penghapusan Akun */}
                <div className="rounded-2xl border border-[#ccd0da] bg-white p-5 shadow-xl shadow-slate-900/5 transition-colors duration-200 sm:p-6 dark:border-[#2a2a2a] dark:bg-[#1b1b1b] dark:shadow-[#090909]/40">
                    <DeleteUserForm className="max-w-xl" />
                </div>
            </div>
        </MainLayout>
    );
}

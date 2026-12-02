import { Fragment, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    Dialog,
    DialogPanel,
    DialogTitle,
    Transition,
    TransitionChild,
} from '@headlessui/react';
import MainLayout from '@/Layouts/MainLayout';
import { formatTanggal } from '@/utils/dateTime';

export default function Index({ admins = [] }) {
    const { auth, flash, errors: pageErrors } = usePage().props;
    const [selectedAdmin, setSelectedAdmin] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const closeModal = () => {
        if (!deleting) {
            setSelectedAdmin(null);
        }
    };

    const deleteAdmin = () => {
        if (!selectedAdmin) {
            return;
        }

        setDeleting(true);
        router.delete(route('akun-admin.destroy', selectedAdmin.id_admin), {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setSelectedAdmin(null);
            },
        });
    };

    return (
        <MainLayout title="Kelola Akun Admin">
            <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-5 px-4 py-6 sm:gap-6 sm:px-6 sm:py-8 lg:px-8 xl:px-6 2xl:px-8">
                {/* Baris Judul & Tombol Tambah Admin (ke /register) */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-[#1e1e2e] sm:text-2xl dark:text-[#cdd6f4]">
                            Kelola Akun Admin
                        </h1>
                        <p className="mt-1 text-sm text-[#5c5f77] dark:text-[#a6adc8]">
                            Daftar akun petugas keamanan (satpam) yang memiliki
                            akses pengelolaan sistem Lost &amp; Found FILKOM.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <p className="text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                            Total:{' '}
                            <span className="font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                                {admins.length}
                            </span>{' '}
                            admin
                        </p>
                        <Link
                            href={route('register')}
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#1e66f5] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/50 focus:ring-offset-2 focus:ring-offset-[#eff1f5] dark:bg-[#89b4fa] dark:text-[#11111b] dark:hover:bg-[#74c7ec] dark:focus:ring-[#89b4fa]/60 dark:focus:ring-offset-[#1e1e2e]"
                        >
                            <span
                                aria-hidden="true"
                                className="text-base leading-none"
                            >
                                +
                            </span>
                            <span>Tambah Admin</span>
                        </Link>
                    </div>
                </div>

                {/* Error penghapusan jika tidak dikirim lewat flash.error */}
                {pageErrors?.delete && !flash?.error && (
                    <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:border-[#f38ba8]/30 dark:bg-[#f38ba8]/10 dark:text-[#f38ba8]">
                        {pageErrors.delete}
                    </div>
                )}

                {/* Tabel Daftar Akun Admin */}
                <div className="min-w-0 overflow-hidden rounded-2xl border border-[#ccd0da] bg-white shadow-xl shadow-slate-900/5 transition-colors duration-200 dark:border-[#313244] dark:bg-[#181825] dark:shadow-[#11111b]/40">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[680px] divide-y divide-[#ccd0da] text-left text-sm lg:min-w-0 dark:divide-[#313244]">
                            <thead className="bg-[#f8fafc] text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:bg-[#11111b]/60 dark:text-[#a6adc8]">
                                <tr>
                                    <th
                                        scope="col"
                                        className="w-14 whitespace-nowrap px-4 py-3.5"
                                    >
                                        No
                                    </th>
                                    <th
                                        scope="col"
                                        className="whitespace-nowrap px-4 py-3.5"
                                    >
                                        Nama Admin
                                    </th>
                                    <th
                                        scope="col"
                                        className="whitespace-nowrap px-4 py-3.5"
                                    >
                                        Username
                                    </th>
                                    <th
                                        scope="col"
                                        className="whitespace-nowrap px-4 py-3.5"
                                    >
                                        Dibuat Pada
                                    </th>
                                    <th
                                        scope="col"
                                        className="whitespace-nowrap px-4 py-3.5 text-right"
                                    >
                                        Aksi
                                    </th>
                                </tr>
                            </thead>

                            {admins.length > 0 && (
                                <tbody className="divide-y divide-[#e6e9ef] text-[#1e1e2e] dark:divide-[#313244]/80 dark:text-[#cdd6f4]">
                                    {admins.map((admin, index) => (
                                        <tr
                                            key={admin.id_admin}
                                            className="transition hover:bg-[#f1f5f9]/80 dark:hover:bg-[#313244]/35"
                                        >
                                            <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                                {index + 1}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3.5 font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                                <span>{admin.nama_admin}</span>
                                                {admin.id_admin ===
                                                    auth.user.id_admin && (
                                                    <span className="ml-2 inline-flex items-center rounded-full border border-[#1e66f5]/30 bg-[#dbeafe] px-2.5 py-0.5 text-xs font-medium text-[#1d4ed8] dark:border-[#89b4fa]/30 dark:bg-[#89b4fa]/15 dark:text-[#89b4fa]">
                                                        Anda
                                                    </span>
                                                )}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                                {admin.username}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                                {formatTanggal(
                                                    admin.created_at,
                                                )}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3.5 text-right">
                                                <div className="inline-flex items-center justify-end gap-1.5">
                                                    <Link
                                                        href={route(
                                                            'akun-admin.edit',
                                                            admin.id_admin,
                                                        )}
                                                        className="rounded-md border border-[#ccd0da] bg-[#f8fafc] px-2.5 py-1 text-xs font-medium text-amber-700 transition hover:border-amber-500/40 hover:bg-amber-50 dark:border-[#45475a] dark:bg-[#313244]/60 dark:text-[#f9e2af] dark:hover:border-[#f9e2af]/50 dark:hover:bg-[#313244]"
                                                    >
                                                        Edit
                                                    </Link>

                                                    {admin.id_admin !==
                                                        auth.user.id_admin && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setSelectedAdmin(
                                                                    admin,
                                                                )
                                                            }
                                                            className="rounded-md border border-[#ccd0da] bg-[#f8fafc] px-2.5 py-1 text-xs font-medium text-[#e11d48] transition hover:border-[#e11d48]/40 hover:bg-[#ffe4e6]/70 dark:border-[#45475a] dark:bg-[#313244]/60 dark:text-[#f38ba8] dark:hover:border-[#f38ba8]/50 dark:hover:bg-[#313244]"
                                                        >
                                                            Hapus
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            )}
                        </table>
                    </div>

                    {admins.length === 0 && (
                        <div className="border-t border-[#e6e9ef] px-6 py-14 text-center text-sm text-[#5c5f77] dark:border-[#313244]/80 dark:text-[#a6adc8]">
                            <p className="font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                Belum ada akun admin tercatat.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Konfirmasi Hapus Admin */}
            <Transition show={Boolean(selectedAdmin)} as={Fragment}>
                <Dialog
                    as="div"
                    className="relative z-50"
                    onClose={closeModal}
                >
                    <TransitionChild
                        as={Fragment}
                        enter="ease-out duration-200"
                        enterFrom="opacity-0"
                        enterTo="opacity-100"
                        leave="ease-in duration-150"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0"
                    >
                        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm dark:bg-[#11111b]/75" />
                    </TransitionChild>

                    <div className="fixed inset-0 overflow-y-auto p-4">
                        <div className="flex min-h-full items-center justify-center">
                            <TransitionChild
                                as={Fragment}
                                enter="ease-out duration-200"
                                enterFrom="opacity-0 translate-y-3 scale-95"
                                enterTo="opacity-100 translate-y-0 scale-100"
                                leave="ease-in duration-150"
                                leaveFrom="opacity-100 translate-y-0 scale-100"
                                leaveTo="opacity-0 translate-y-3 scale-95"
                            >
                                <DialogPanel className="w-full max-w-sm rounded-2xl border border-[#ccd0da] bg-white p-6 text-[#1e1e2e] shadow-2xl shadow-slate-900/20 dark:border-[#313244] dark:bg-[#181825] dark:text-[#cdd6f4] dark:shadow-[#11111b]/70">
                                    <DialogTitle className="text-lg font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                                        Hapus Akun Admin
                                    </DialogTitle>

                                    <p className="mt-2 text-sm text-[#5c5f77] dark:text-[#a6adc8]">
                                        Apakah Anda yakin ingin menghapus akun{' '}
                                        <span className="font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                                            {selectedAdmin?.nama_admin}
                                        </span>
                                        ? Tindakan ini tidak dapat dibatalkan.
                                    </p>

                                    <div className="mt-6 flex items-center justify-end gap-3">
                                        <button
                                            type="button"
                                            onClick={closeModal}
                                            disabled={deleting}
                                            className="rounded-lg border border-[#ccd0da] px-4 py-2 text-sm font-medium text-[#1e1e2e] transition hover:bg-[#e6e9ef] disabled:opacity-50 dark:border-[#45475a] dark:text-[#cdd6f4] dark:hover:bg-[#313244]"
                                        >
                                            Batal
                                        </button>
                                        <button
                                            type="button"
                                            onClick={deleteAdmin}
                                            disabled={deleting}
                                            className="rounded-lg bg-[#e11d48] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#be123c] disabled:opacity-50 dark:bg-[#f38ba8] dark:text-[#11111b] dark:hover:bg-[#eba0ac]"
                                        >
                                            {deleting
                                                ? 'Menghapus...'
                                                : 'Hapus'}
                                        </button>
                                    </div>
                                </DialogPanel>
                            </TransitionChild>
                        </div>
                    </div>
                </Dialog>
            </Transition>
        </MainLayout>
    );
}

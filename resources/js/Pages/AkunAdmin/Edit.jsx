import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PasswordInput from '@/Components/PasswordInput';
import TextInput from '@/Components/TextInput';
import MainLayout from '@/Layouts/MainLayout';
import { Link, useForm } from '@inertiajs/react';

export default function Edit({ admin }) {
    const { data, setData, put, processing, errors } = useForm({
        nama_admin: admin.nama_admin,
        username: admin.username,
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        put(route('akun-admin.update', admin.id_admin));
    };

    const inputClass =
        'mt-1.5 block w-full !rounded-lg !border-[#ccd0da] !bg-[#f8fafc] px-3.5 py-2.5 text-sm !text-[#1e1e2e] placeholder:!text-[#8c8fa1] shadow-sm transition focus:!border-[#1e66f5] focus:!ring-[#1e66f5]/30 dark:!border-[#45475a] dark:!bg-[#1e1e2e] dark:!text-[#cdd6f4] dark:placeholder:!text-[#6c7086] dark:focus:!border-[#89b4fa] dark:focus:!ring-[#89b4fa]/40';

    return (
        <MainLayout title={`Edit Admin — ${admin.nama_admin}`}>
            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                <div>
                    <Link
                        href={route('akun-admin.index')}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#ccd0da] bg-white px-3.5 py-2 text-sm font-medium text-[#1e1e2e] shadow-sm transition hover:border-[#1e66f5]/50 hover:bg-[#dbeafe] hover:text-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/40 dark:border-[#45475a] dark:bg-[#181825] dark:text-[#cdd6f4] dark:hover:border-[#89b4fa]/60 dark:hover:bg-[#313244] dark:hover:text-[#89b4fa] dark:focus:ring-[#89b4fa]/40"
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
                        <span>Kembali ke Daftar Admin</span>
                    </Link>

                    <h1 className="mt-4 text-xl font-bold tracking-tight text-[#1e1e2e] sm:text-2xl dark:text-[#cdd6f4]">
                        Edit Admin: {admin.nama_admin}
                    </h1>
                    <p className="mt-1 text-sm text-[#5c5f77] dark:text-[#a6adc8]">
                        Perbarui nama, username, atau atur ulang kata sandi akun
                        petugas ini.
                    </p>
                </div>

                <div className="rounded-2xl border border-[#ccd0da] bg-white p-5 shadow-xl shadow-slate-900/5 transition-colors duration-200 sm:p-6 dark:border-[#313244] dark:bg-[#181825] dark:shadow-[#11111b]/40">
                    <form onSubmit={submit} className="space-y-5">
                        <div>
                            <InputLabel
                                htmlFor="nama_admin"
                                value="Nama Admin"
                                className="!text-[#1e1e2e] dark:!text-[#cdd6f4]"
                            />
                            <TextInput
                                id="nama_admin"
                                type="text"
                                className={inputClass}
                                value={data.nama_admin}
                                onChange={(e) =>
                                    setData('nama_admin', e.target.value)
                                }
                                isFocused={true}
                                required
                            />
                            <InputError
                                message={errors.nama_admin}
                                className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="username"
                                value="Username"
                                className="!text-[#1e1e2e] dark:!text-[#cdd6f4]"
                            />
                            <TextInput
                                id="username"
                                type="text"
                                className={inputClass}
                                value={data.username}
                                onChange={(e) =>
                                    setData('username', e.target.value)
                                }
                                required
                            />
                            <InputError
                                message={errors.username}
                                className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                            />
                        </div>

                        <div className="border-t border-[#e6e9ef] pt-5 dark:border-[#313244]">
                            <InputLabel
                                htmlFor="password"
                                value="Kata Sandi Baru (Opsional)"
                                className="!text-[#1e1e2e] dark:!text-[#cdd6f4]"
                            />
                            <PasswordInput
                                id="password"
                                className={inputClass}
                                value={data.password}
                                onChange={(e) =>
                                    setData('password', e.target.value)
                                }
                                autoComplete="new-password"
                            />
                            <p className="mt-1.5 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                Kosongkan jika tidak ingin mengubah kata sandi.
                            </p>
                            <InputError
                                message={errors.password}
                                className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="password_confirmation"
                                value="Konfirmasi Kata Sandi Baru"
                                className="!text-[#1e1e2e] dark:!text-[#cdd6f4]"
                            />
                            <PasswordInput
                                id="password_confirmation"
                                className={inputClass}
                                value={data.password_confirmation}
                                onChange={(e) =>
                                    setData(
                                        'password_confirmation',
                                        e.target.value,
                                    )
                                }
                                autoComplete="new-password"
                            />
                            <InputError
                                message={errors.password_confirmation}
                                className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                            />
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#e6e9ef] pt-5 dark:border-[#313244]">
                            <Link
                                href={route('akun-admin.index')}
                                className="rounded-lg border border-[#ccd0da] px-4 py-2 text-sm font-medium text-[#1e1e2e] transition hover:bg-[#e6e9ef] dark:border-[#45475a] dark:text-[#cdd6f4] dark:hover:bg-[#313244]"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-lg bg-[#1e66f5] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1d4ed8] disabled:opacity-50 dark:bg-[#89b4fa] dark:text-[#11111b] dark:hover:bg-[#74c7ec]"
                            >
                                {processing ? 'Memperbarui...' : 'Perbarui'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </MainLayout>
    );
}

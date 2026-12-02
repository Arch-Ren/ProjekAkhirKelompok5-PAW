import ApplicationLogo from '@/Components/ApplicationLogo';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PasswordInput from '@/Components/PasswordInput';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import MainLayout from '@/Layouts/MainLayout';
import { Link, useForm } from '@inertiajs/react';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        nama_admin: '',
        username: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('register'), {
            onSuccess: () => reset(),
            onError: () => reset('password', 'password_confirmation'),
        });
    };

    const inputThemeClass =
        'mt-1 block w-full !border-[#ccd0da] !bg-[#f8fafc] !text-[#1e1e2e] placeholder:!text-[#8c8fa1] focus:!border-[#1e66f5] focus:!ring-[#1e66f5] dark:!border-[#3f3f3f] dark:!bg-[#111111] dark:!text-[#f5f5f5] dark:placeholder:!text-[#737373] dark:focus:!border-[#ff9e64] dark:focus:!ring-[#ff9e64]';

    return (
        <MainLayout title="Daftarkan Akun Admin">
            <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-10 lg:px-8 xl:px-6 2xl:px-8">
                <div>
                    <Link href={route('dashboard')}>
                        <ApplicationLogo className="h-20 w-20 fill-current text-[#e11d48] dark:text-[#f38ba8]" />
                    </Link>
                </div>

                <div className="mt-6 w-full max-w-md overflow-hidden rounded-xl border border-[#ccd0da] bg-white px-6 py-5 shadow-xl shadow-slate-900/5 transition-colors duration-200 dark:border-[#2a2a2a] dark:bg-[#1b1b1b] dark:shadow-[#090909]/50">
                    <form onSubmit={submit}>
                        <div>
                            <InputLabel
                                htmlFor="nama_admin"
                                value="Nama Admin"
                                className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                            />

                            <TextInput
                                id="nama_admin"
                                name="nama_admin"
                                value={data.nama_admin}
                                className={inputThemeClass}
                                autoComplete="name"
                                isFocused={true}
                                onChange={(e) =>
                                    setData('nama_admin', e.target.value)
                                }
                                required
                            />

                            <InputError
                                message={errors.nama_admin}
                                className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                            />
                        </div>

                        <div className="mt-4">
                            <InputLabel
                                htmlFor="username"
                                value="Username"
                                className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                            />

                            <TextInput
                                id="username"
                                type="text"
                                name="username"
                                value={data.username}
                                className={inputThemeClass}
                                autoComplete="username"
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

                        <div className="mt-4 [&_button:hover]:!text-[#1e1e2e] [&_button]:!text-[#6c6f85] dark:[&_button:hover]:!text-[#f5f5f5] dark:[&_button]:!text-[#a3a3a3]">
                            <InputLabel
                                htmlFor="password"
                                value="Kata Sandi"
                                className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                            />

                            <PasswordInput
                                id="password"
                                name="password"
                                value={data.password}
                                className={inputThemeClass}
                                autoComplete="new-password"
                                onChange={(e) =>
                                    setData('password', e.target.value)
                                }
                                required
                            />

                            <InputError
                                message={errors.password}
                                className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                            />
                        </div>

                        <div className="mt-4 [&_button:hover]:!text-[#1e1e2e] [&_button]:!text-[#6c6f85] dark:[&_button:hover]:!text-[#f5f5f5] dark:[&_button]:!text-[#a3a3a3]">
                            <InputLabel
                                htmlFor="password_confirmation"
                                value="Konfirmasi Kata Sandi"
                                className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                            />

                            <PasswordInput
                                id="password_confirmation"
                                name="password_confirmation"
                                value={data.password_confirmation}
                                className={inputThemeClass}
                                autoComplete="new-password"
                                onChange={(e) =>
                                    setData(
                                        'password_confirmation',
                                        e.target.value,
                                    )
                                }
                                required
                            />

                            <InputError
                                message={errors.password_confirmation}
                                className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                            />
                        </div>

                        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                            <Link
                                href={route('akun-admin.index')}
                                className="text-sm font-medium text-[#5c5f77] transition hover:text-[#1e66f5] dark:text-[#a3a3a3] dark:hover:text-[#ff9e64]"
                            >
                                &larr; Daftar Akun Admin
                            </Link>

                            <PrimaryButton
                                className="!bg-[#1e66f5] !text-white hover:!bg-[#1d4ed8] focus:!bg-[#1d4ed8] focus:!ring-[#1e66f5] focus:!ring-offset-white active:!bg-[#1e40af] dark:!bg-[#ff9e64] dark:!text-[#090909] dark:hover:!bg-[#ffb48a] dark:focus:!bg-[#ffb48a] dark:focus:!ring-[#ff9e64] dark:focus:!ring-offset-[#1b1b1b] dark:active:!bg-[#ffb48a]"
                                disabled={processing}
                            >
                                Daftarkan Admin
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </div>
        </MainLayout>
    );
}

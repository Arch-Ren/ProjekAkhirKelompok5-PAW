import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PasswordInput from '@/Components/PasswordInput';
import { Transition } from '@headlessui/react';
import { useForm } from '@inertiajs/react';
import { useRef } from 'react';

export default function UpdatePasswordForm({ className = '' }) {
    const passwordInput = useRef();
    const currentPasswordInput = useRef();

    const {
        data,
        setData,
        errors,
        put,
        reset,
        processing,
        recentlySuccessful,
    } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updatePassword = (e) => {
        e.preventDefault();

        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: (errors) => {
                if (errors.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current.focus();
                }

                if (errors.current_password) {
                    reset('current_password');
                    currentPasswordInput.current.focus();
                }
            },
        });
    };

    const inputClass =
        'mt-1.5 block w-full !rounded-lg !border-[#ccd0da] !bg-[#f8fafc] px-3.5 py-2.5 text-sm !text-[#1e1e2e] placeholder:!text-[#8c8fa1] shadow-sm transition focus:!border-[#1e66f5] focus:!ring-[#1e66f5]/30 dark:!border-[#45475a] dark:!bg-[#1e1e2e] dark:!text-[#cdd6f4] dark:placeholder:!text-[#6c7086] dark:focus:!border-[#89b4fa] dark:focus:!ring-[#89b4fa]/40';

    return (
        <section className={className}>
            <header className="border-b border-[#e6e9ef] pb-4 dark:border-[#313244]">
                <h2 className="text-base font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                    Ubah Kata Sandi
                </h2>

                <p className="mt-1 text-xs text-[#5c5f77] sm:text-sm dark:text-[#a6adc8]">
                    Pastikan akun Anda menggunakan kata sandi yang panjang dan
                    kuat agar tetap aman.
                </p>
            </header>

            <form onSubmit={updatePassword} className="mt-5 space-y-5">
                <div>
                    <InputLabel
                        htmlFor="current_password"
                        value="Kata Sandi Saat Ini"
                        className="!text-[#1e1e2e] dark:!text-[#cdd6f4]"
                    />

                    <PasswordInput
                        id="current_password"
                        ref={currentPasswordInput}
                        value={data.current_password}
                        onChange={(e) =>
                            setData('current_password', e.target.value)
                        }
                        className={inputClass}
                        autoComplete="current-password"
                    />

                    <InputError
                        message={errors.current_password}
                        className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                    />
                </div>

                <div>
                    <InputLabel
                        htmlFor="password"
                        value="Kata Sandi Baru"
                        className="!text-[#1e1e2e] dark:!text-[#cdd6f4]"
                    />

                    <PasswordInput
                        id="password"
                        ref={passwordInput}
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        className={inputClass}
                        autoComplete="new-password"
                    />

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
                        value={data.password_confirmation}
                        onChange={(e) =>
                            setData('password_confirmation', e.target.value)
                        }
                        className={inputClass}
                        autoComplete="new-password"
                    />

                    <InputError
                        message={errors.password_confirmation}
                        className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                    <button
                        type="submit"
                        disabled={processing}
                        className="rounded-lg bg-[#1e66f5] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/50 focus:ring-offset-2 focus:ring-offset-white disabled:opacity-50 dark:bg-[#89b4fa] dark:text-[#11111b] dark:hover:bg-[#74c7ec] dark:focus:ring-[#89b4fa]/60 dark:focus:ring-offset-[#181825]"
                    >
                        {processing ? 'Menyimpan...' : 'Simpan'}
                    </button>

                    <Transition
                        show={recentlySuccessful}
                        enter="transition ease-in-out"
                        enterFrom="opacity-0"
                        leave="transition ease-in-out"
                        leaveTo="opacity-0"
                    >
                        <p className="text-sm font-medium text-emerald-600 dark:text-[#a6e3a1]">
                            Kata sandi berhasil diperbarui.
                        </p>
                    </Transition>
                </div>
            </form>
        </section>
    );
}

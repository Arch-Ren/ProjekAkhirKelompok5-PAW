import ApplicationLogo from '@/Components/ApplicationLogo';
import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PasswordInput from '@/Components/PasswordInput';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import ThemeToggle from '@/Components/ThemeToggle';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        username: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    const inputThemeClass =
        'mt-1 block w-full !border-[#ccd0da]/75 !bg-white/55 !text-[#1e1e2e] placeholder:!text-[#8c8fa1] focus:!border-[#1e66f5] focus:!ring-[#1e66f5] dark:!border-white/[0.11] dark:!bg-black/35 dark:!text-[#f5f5f5] dark:placeholder:!text-[#737373] dark:focus:!border-[#ff9e64] dark:focus:!ring-[#ff9e64]';

    return (
        <div className="relative isolate flex min-h-screen min-w-[320px] flex-col items-center justify-center px-4 py-8 text-[#1e1e2e] transition-colors duration-200 selection:bg-[#1e66f5] selection:text-white sm:px-6 sm:py-10 dark:text-[#f5f5f5] dark:selection:bg-[#ff9e64] dark:selection:text-[#090909]">
            <Head title="Log in" />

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

            <div className="glass-surface mt-6 w-full max-w-md overflow-hidden rounded-2xl border px-6 py-5 transition-colors duration-200">
                {status && (
                    <div className="mb-4 text-sm font-medium text-emerald-600 dark:text-[#a6e3a1]">
                        {status}
                    </div>
                )}

                <form onSubmit={submit}>
                    <div>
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
                            isFocused={true}
                            onChange={(e) =>
                                setData('username', e.target.value)
                            }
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
                            autoComplete="current-password"
                            onChange={(e) =>
                                setData('password', e.target.value)
                            }
                        />

                        <InputError
                            message={errors.password}
                            className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                        />
                    </div>

                    <div className="mt-4 block">
                        <label className="flex items-center">
                            <Checkbox
                                name="remember"
                                checked={data.remember}
                                className="!border-[#ccd0da]/75 !bg-white/55 !text-[#1e66f5] focus:!ring-[#1e66f5] focus:!ring-offset-white dark:!border-white/[0.11] dark:!bg-black/35 dark:!text-[#ff9e64] dark:focus:!ring-[#ff9e64] dark:focus:!ring-offset-[#1b1b1b]"
                                onChange={(e) =>
                                    setData('remember', e.target.checked)
                                }
                            />
                            <span className="ms-2 text-sm text-[#5c5f77] dark:text-[#a3a3a3]">
                                Remember me
                            </span>
                        </label>
                    </div>

                    <div className="mt-4 flex items-center justify-end">
                        {canResetPassword && (
                            <Link
                                href={route('password.request')}
                                className="rounded-md text-sm text-[#5c5f77] underline hover:text-[#1e1e2e] focus:outline-none focus:ring-2 focus:ring-[#1e66f5] focus:ring-offset-2 focus:ring-offset-white dark:text-[#a3a3a3] dark:hover:text-[#f5f5f5] dark:focus:ring-[#ff9e64] dark:focus:ring-offset-[#1b1b1b]"
                            >
                                Forgot password?
                            </Link>
                        )}

                        <PrimaryButton
                            className="ms-4 !bg-[#1e66f5] !text-white hover:!bg-[#1d4ed8] focus:!bg-[#1d4ed8] focus:!ring-[#1e66f5] focus:!ring-offset-white active:!bg-[#1e40af] dark:!bg-[#ff9e64] dark:!text-[#090909] dark:hover:!bg-[#ffb48a] dark:focus:!bg-[#ffb48a] dark:focus:!ring-[#ff9e64] dark:focus:!ring-offset-[#1b1b1b] dark:active:!bg-[#ffb48a]"
                            disabled={processing}
                        >
                            Log in
                        </PrimaryButton>
                    </div>
                </form>
            </div>
        </div>
    );
}

import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, useForm } from '@inertiajs/react';

export default function ResetPassword({ token, email }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        token: token,
        email: email,
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    const inputThemeClass =
        'mt-1 block w-full !border-[#ccd0da]/75 !bg-white/55 !text-[#1e1e2e] placeholder:!text-[#8c8fa1] focus:!border-[#1e66f5] focus:!ring-[#1e66f5] dark:!border-white/[0.11] dark:!bg-black/35 dark:!text-[#f5f5f5] dark:placeholder:!text-[#737373] dark:focus:!border-[#ff9e64] dark:focus:!ring-[#ff9e64]';

    return (
        <GuestLayout>
            <Head title="Reset Password" />

            <form onSubmit={submit}>
                <div>
                    <InputLabel
                        htmlFor="email"
                        value="Email"
                        className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                    />

                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className={inputThemeClass}
                        autoComplete="username"
                        onChange={(e) => setData('email', e.target.value)}
                    />

                    <InputError
                        message={errors.email}
                        className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                    />
                </div>

                <div className="mt-4">
                    <InputLabel
                        htmlFor="password"
                        value="Password"
                        className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                    />

                    <TextInput
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        className={inputThemeClass}
                        autoComplete="new-password"
                        isFocused={true}
                        onChange={(e) => setData('password', e.target.value)}
                    />

                    <InputError
                        message={errors.password}
                        className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                    />
                </div>

                <div className="mt-4">
                    <InputLabel
                        htmlFor="password_confirmation"
                        value="Confirm Password"
                        className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                    />

                    <TextInput
                        type="password"
                        id="password_confirmation"
                        name="password_confirmation"
                        value={data.password_confirmation}
                        className={inputThemeClass}
                        autoComplete="new-password"
                        onChange={(e) =>
                            setData('password_confirmation', e.target.value)
                        }
                    />

                    <InputError
                        message={errors.password_confirmation}
                        className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                    />
                </div>

                <div className="mt-4 flex items-center justify-end">
                    <PrimaryButton
                        className="ms-4 !bg-[#1e66f5] !text-white hover:!bg-[#1d4ed8] focus:!bg-[#1d4ed8] focus:!ring-[#1e66f5] focus:!ring-offset-white active:!bg-[#1e40af] dark:!bg-[#ff9e64] dark:!text-[#090909] dark:hover:!bg-[#ffb48a] dark:focus:!bg-[#ffb48a] dark:focus:!ring-[#ff9e64] dark:focus:!ring-offset-[#1b1b1b] dark:active:!bg-[#ffb48a]"
                        disabled={processing}
                    >
                        Reset Password
                    </PrimaryButton>
                </div>
            </form>
        </GuestLayout>
    );
}

import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, useForm } from '@inertiajs/react';

export default function ForgotPassword({ status }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('password.email'));
    };

    const inputThemeClass =
        'mt-1 block w-full !border-[#ccd0da]/75 !bg-white/55 !text-[#1e1e2e] placeholder:!text-[#8c8fa1] focus:!border-[#1e66f5] focus:!ring-[#1e66f5] dark:!border-white/[0.11] dark:!bg-black/35 dark:!text-[#f5f5f5] dark:placeholder:!text-[#737373] dark:focus:!border-[#ff9e64] dark:focus:!ring-[#ff9e64]';

    return (
        <GuestLayout>
            <Head title="Forgot Password" />

            <div className="mb-4 text-sm text-[#5c5f77] dark:text-[#a3a3a3]">
                Forgot your password? No problem. Just let us know your email
                address and we will email you a password reset link that will
                allow you to choose a new one.
            </div>

            {status && (
                <div className="mb-4 text-sm font-medium text-emerald-600 dark:text-[#a6e3a1]">
                    {status}
                </div>
            )}

            <form onSubmit={submit}>
                <TextInput
                    id="email"
                    type="email"
                    name="email"
                    value={data.email}
                    className={inputThemeClass}
                    isFocused={true}
                    onChange={(e) => setData('email', e.target.value)}
                />

                <InputError
                    message={errors.email}
                    className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                />

                <div className="mt-4 flex items-center justify-end">
                    <PrimaryButton
                        className="ms-4 !bg-[#1e66f5] !text-white hover:!bg-[#1d4ed8] focus:!bg-[#1d4ed8] focus:!ring-[#1e66f5] focus:!ring-offset-white active:!bg-[#1e40af] dark:!bg-[#ff9e64] dark:!text-[#090909] dark:hover:!bg-[#ffb48a] dark:focus:!bg-[#ffb48a] dark:focus:!ring-[#ff9e64] dark:focus:!ring-offset-[#1b1b1b] dark:active:!bg-[#ffb48a]"
                        disabled={processing}
                    >
                        Email Password Reset Link
                    </PrimaryButton>
                </div>
            </form>
        </GuestLayout>
    );
}

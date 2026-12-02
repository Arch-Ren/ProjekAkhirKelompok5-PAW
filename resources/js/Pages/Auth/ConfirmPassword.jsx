import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, useForm } from '@inertiajs/react';

export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } = useForm({
        password: '',
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('password.confirm'), {
            onFinish: () => reset('password'),
        });
    };

    const inputThemeClass =
        'mt-1 block w-full !border-[#ccd0da]/75 !bg-white/55 !text-[#1e1e2e] placeholder:!text-[#8c8fa1] focus:!border-[#1e66f5] focus:!ring-[#1e66f5] dark:!border-white/[0.11] dark:!bg-black/35 dark:!text-[#f5f5f5] dark:placeholder:!text-[#737373] dark:focus:!border-[#ff9e64] dark:focus:!ring-[#ff9e64]';

    return (
        <GuestLayout>
            <Head title="Confirm Password" />

            <div className="mb-4 text-sm text-[#5c5f77] dark:text-[#a3a3a3]">
                This is a secure area of the application. Please confirm your
                password before continuing.
            </div>

            <form onSubmit={submit}>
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
                        isFocused={true}
                        onChange={(e) => setData('password', e.target.value)}
                    />

                    <InputError
                        message={errors.password}
                        className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                    />
                </div>

                <div className="mt-4 flex items-center justify-end">
                    <PrimaryButton
                        className="ms-4 !bg-[#1e66f5] !text-white hover:!bg-[#1d4ed8] focus:!bg-[#1d4ed8] focus:!ring-[#1e66f5] focus:!ring-offset-white active:!bg-[#1e40af] dark:!bg-[#ff9e64] dark:!text-[#090909] dark:hover:!bg-[#ffb48a] dark:focus:!bg-[#ffb48a] dark:focus:!ring-[#ff9e64] dark:focus:!ring-offset-[#1b1b1b] dark:active:!bg-[#ffb48a]"
                        disabled={processing}
                    >
                        Confirm
                    </PrimaryButton>
                </div>
            </form>
        </GuestLayout>
    );
}

import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import { Transition } from '@headlessui/react';
import { useForm, usePage } from '@inertiajs/react';

export default function UpdateProfileInformation({ className = '' }) {
    const user = usePage().props.auth.user;

    const { data, setData, patch, errors, processing, recentlySuccessful } =
        useForm({
            nama_admin: user.nama_admin,
            username: user.username,
        });

    const submit = (e) => {
        e.preventDefault();

        patch(route('profile.update'), { preserveScroll: true });
    };

    const inputClass =
        'mt-1.5 block w-full !rounded-lg !border-[#ccd0da]/75 !bg-white/55 px-3.5 py-2.5 text-sm !text-[#1e1e2e] placeholder:!text-[#8c8fa1] shadow-sm transition focus:!border-[#1e66f5] focus:!ring-[#1e66f5]/30 dark:!border-white/[0.11] dark:!bg-black/35 dark:!text-[#f5f5f5] dark:placeholder:!text-[#737373] dark:focus:!border-[#ff9e64] dark:focus:!ring-[#ff9e64]/40';

    return (
        <section className={className}>
            <header className="border-b border-[#e6e9ef] pb-4 dark:border-[#2a2a2a]">
                <h2 className="text-base font-semibold text-[#1e1e2e] dark:text-[#f5f5f5]">
                    Data Diri
                </h2>

                <p className="mt-1 text-xs text-[#5c5f77] sm:text-sm dark:text-[#a3a3a3]">
                    Ubah nama dan username akun admin yang sedang dipakai.
                </p>
            </header>

            <form onSubmit={submit} className="mt-5 space-y-5">
                <div>
                    <InputLabel
                        htmlFor="nama_admin"
                        value="Nama Admin"
                        className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                    />

                    <TextInput
                        id="nama_admin"
                        className={inputClass}
                        value={data.nama_admin}
                        onChange={(e) => setData('nama_admin', e.target.value)}
                        required
                        isFocused
                        autoComplete="name"
                    />

                    <InputError
                        className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                        message={errors.nama_admin}
                    />
                </div>

                <div>
                    <InputLabel
                        htmlFor="username"
                        value="Username"
                        className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                    />

                    <TextInput
                        id="username"
                        className={inputClass}
                        value={data.username}
                        onChange={(e) => setData('username', e.target.value)}
                        required
                        autoComplete="username"
                    />

                    <InputError
                        className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                        message={errors.username}
                    />
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                    <button
                        type="submit"
                        disabled={processing}
                        className="rounded-lg bg-[#1e66f5] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/50 focus:ring-offset-2 focus:ring-offset-white disabled:opacity-50 dark:bg-[#ff9e64] dark:text-[#090909] dark:hover:bg-[#ffb48a] dark:focus:ring-[#ff9e64]/60 dark:focus:ring-offset-[#1b1b1b]"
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
                            Data diri berhasil disimpan.
                        </p>
                    </Transition>
                </div>
            </form>
        </section>
    );
}

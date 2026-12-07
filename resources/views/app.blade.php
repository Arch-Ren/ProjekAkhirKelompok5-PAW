<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <title inertia>{{ config('app.name', 'Lost & Found FILKOM') }}</title>

        <!-- Fonts -->
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600&display=swap" rel="stylesheet" />

        <!-- Inisialisasi tema (dark default) sebelum render awal -->
        <script>
            (function () {
                var saved = localStorage.getItem('theme');
                var isDark = saved ? saved === 'dark' : true;
                document.documentElement.classList.toggle('dark', isDark);
            })();
        </script>

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        @vite(['resources/js/app.jsx', "resources/js/Pages/{$page['component']}.jsx"])
        @inertiaHead
    </head>
    <body class="bg-[#edf1f7] font-sans text-[#1e1e2e] antialiased dark:bg-[#0d0d0d] dark:text-[#f5f5f5]">
        @inertia
    </body>
</html>

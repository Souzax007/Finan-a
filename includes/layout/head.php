<?php defined('SOUZAX') || exit; ?>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
    <meta name="theme-color" content="#0A0A0A">
    <meta name="author" content="Marcos Souza (SouzaX)">
    <meta name="generator" content="SouzaX">
    <title><?= htmlspecialchars(SOUZAX_TITULO, ENT_QUOTES, 'UTF-8') ?></title>
    <link rel="icon" href="assets/brand/favicon.ico" sizes="any">
    <link rel="apple-touch-icon" href="assets/brand/apple-touch-icon.png">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="preconnect" href="https://cdn.lordicon.com">
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=JetBrains+Mono:wght@500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="<?= souzax_asset('css/app.css') ?>">
    <script>
        /* Aplica o tema antes da primeira pintura, para a tela não piscar no tema errado */
        (function () {
            var t = 'dark';
            try {
                t = localStorage.getItem('souzax:theme') || 'system';
                if (t === 'system') t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
            } catch (e) { /* sem armazenamento: escuro */ }
            document.documentElement.setAttribute('data-theme', t === 'light' ? 'light' : 'dark');
        })();
    </script>

    <!-- Bibliotecas de animação (carregam uma única vez) -->
    <script src="https://cdn.lordicon.com/lordicon.js" defer></script>
    <script src="https://unpkg.com/@rive-app/canvas@2.58.0/rive.js" defer></script>
    <script type="module" src="https://unpkg.com/@lottiefiles/dotlottie-wc@0.12.2/dist/dotlottie-wc.js"></script>
    <script src="<?= souzax_asset('js/app.js') ?>" defer></script>

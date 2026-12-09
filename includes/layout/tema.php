<?php defined('SOUZAX') || exit; ?>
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

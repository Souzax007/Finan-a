<?php
/*
  SouzaX Finanças
  Autor: Marcos Souza (SouzaX) · github.com/Souzax007
  © 2026 SouzaX — todos os direitos reservados.

  A página é montada com as partes da pasta includes/.
  O conteúdo de cada tela é desenhado pelo assets/js/app.js.
*/
define('SOUZAX', true);
define('SOUZAX_RAIZ', __DIR__);

require_once SOUZAX_RAIZ . '/includes/config.php';
?>
<!DOCTYPE html>
<!--
  SouzaX Finanças
  Autor: Marcos Souza (SouzaX) · github.com/Souzax007
  © 2026 SouzaX — todos os direitos reservados.
-->
<html lang="pt-BR" data-theme="dark">
<head>
<?php include SOUZAX_RAIZ . '/includes/layout/head.php'; ?>
</head>
<body>
<?php include SOUZAX_RAIZ . '/includes/layout/boot.php'; ?>

    <div class="souzax-shell" id="souzax-shell">
<?php include SOUZAX_RAIZ . '/includes/layout/sidebar.php'; ?>

        <!-- ============ Main ============ -->
        <div class="souzax-main">
<?php include SOUZAX_RAIZ . '/includes/layout/topbar.php'; ?>

            <main class="souzax-view" id="souzax-view" tabindex="-1"></main>
        </div>

<?php include SOUZAX_RAIZ . '/includes/layout/tabbar.php'; ?>
    </div>

<?php include SOUZAX_RAIZ . '/includes/modais/confirmacao.php'; ?>
<?php include SOUZAX_RAIZ . '/includes/modais/boas-vindas.php'; ?>
<?php include SOUZAX_RAIZ . '/includes/layout/toast.php'; ?>
</body>
</html>

<?php defined('SOUZAX') || exit; ?>
        <!-- ============ Sidebar (desktop) / gaveta (mobile) ============ -->
        <aside class="souzax-sidebar" id="souzax-sidebar" aria-label="Menu principal">
            <a class="souzax-brand" href="#/visao-geral" aria-label="SouzaX — ir para a visão geral">
                <img class="souzax-brand-full" src="assets/brand/souzax-logo-horizontal.svg" alt="SouzaX — Desenvolvimento, Inovação, Tecnologia">
                <img class="souzax-brand-mark" src="assets/brand/souzax-icone.svg" alt="SouzaX">
            </a>
            <nav class="souzax-nav" id="souzax-nav"></nav>
            <div class="souzax-pin-wrap">
                <button class="souzax-pin-btn" id="souzax-pin-btn" data-action="toggle-pin" aria-pressed="false" aria-label="Fixar menu aberto" title="Fixar menu aberto">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4h6l-1 6 3 3v2H7v-2l3-3-1-6z"/><path d="M12 15v5"/></svg>
                </button>
            </div>
        </aside>
        <div class="souzax-scrim" id="souzax-scrim" data-action="close-drawer"></div>

<?php defined('SOUZAX') || exit; ?>
            <header class="souzax-topbar">
                <div class="souzax-topbar-left">
                    <button class="souzax-icon-btn souzax-only-mobile" data-action="open-drawer" aria-label="Abrir menu">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg>
                    </button>
                    <h1 id="souzax-page-title">Visão geral</h1>
                    <div class="souzax-period" id="souzax-period">
                        <span class="souzax-period-ic" id="souzax-period-icon"></span>
                        <button class="souzax-period-arrow" data-action="period-prev" aria-label="Período anterior"><svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg></button>
                        <span class="souzax-period-label" id="souzax-period-label">—</span>
                        <button class="souzax-period-arrow" data-action="period-next" aria-label="Próximo período"><svg viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg></button>
                        <select id="souzax-period-mode" aria-label="Agrupar por">
                            <option value="month">Mês</option>
                            <option value="year">Ano</option>
                            <option value="all">Tudo</option>
                        </select>
                    </div>
                </div>
                <div class="souzax-topbar-right">
                    <label class="souzax-search" id="souzax-search-box">
                        <span id="souzax-search-icon"></span>
                        <input type="search" id="souzax-global-search" placeholder="Buscar lançamentos…" autocomplete="off">
                    </label>
                    <button class="souzax-icon-btn" data-action="toggle-theme" aria-label="Alternar tema claro e escuro" id="souzax-theme-btn"></button>
                    <button class="souzax-icon-btn" data-action="toggle-hide" aria-label="Mostrar ou esconder valores" id="souzax-eye-btn">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path class="souzax-eye-slash" d="M3 3l18 18"/></svg>
                    </button>
                    <div class="souzax-bell-wrap">
                        <button class="souzax-icon-btn" data-action="toggle-notes" aria-label="Alertas" id="souzax-bell-btn"></button>
                        <div class="souzax-dropdown" id="souzax-notes" role="menu"></div>
                    </div>
                    <button class="souzax-btn souzax-btn-accent souzax-only-desktop" data-action="new-entry" id="souzax-new-btn"></button>
                    <button class="souzax-avatar" data-action="go" data-route="ajustes" aria-label="Seu perfil" id="souzax-avatar">EU</button>
                </div>
            </header>

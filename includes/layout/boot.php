<?php defined('SOUZAX') || exit; ?>
    <!-- Carregamento inicial: a moeda SouzaX girando em 3D -->
    <div class="souzax-boot" id="souzax-boot" aria-hidden="true">
        <div class="souzax-boot-stage">
            <div class="souzax-boot-halo"></div>
            <div class="souzax-coin-tilt">
                <div class="souzax-coin">
<?php foreach (range(-5, 5) as $z): ?>
                    <img class="souzax-coin-edge" src="assets/brand/souzax-icone.svg" alt="" style="--souzax-z:<?= $z ?>px">
<?php endforeach; ?>
                    <span class="souzax-coin-face souzax-coin-front"><img src="assets/brand/souzax-icone.svg" alt=""></span>
                    <span class="souzax-coin-face souzax-coin-back"><img src="assets/brand/souzax-icone.svg" alt=""></span>
                </div>
            </div>
            <div class="souzax-boot-shadow"></div>
        </div>
        <div class="souzax-boot-bar"><span></span></div>
        <p class="souzax-boot-text">Carregando suas finanças…</p>
    </div>

-- SouzaX Finanças · banco MySQL/MariaDB
--
-- Cria o banco, o usuário que a aplicação usa e as tabelas de acesso.
-- Rode como administrador do MySQL:   mysql -u root -p < docs/banco-de-dados.sql
--
-- Antes de rodar, troque:
--   TROQUE_POR_UMA_SENHA_FORTE  →  a senha do usuário da aplicação (a mesma de config/segredos.php)
--   '%'                         →  o IP/host do servidor da aplicação, se quiser restringir de onde ele conecta
--
-- Dados do banco (saldo, lançamentos, fatura) NÃO ficam aqui: vêm da Pluggy a cada acesso.

CREATE DATABASE IF NOT EXISTS souzax_financas
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

-- Usuário só da aplicação: lê e grava nas tabelas, sem poder criar ou apagar tabelas.
CREATE USER IF NOT EXISTS 'souzax_app'@'%' IDENTIFIED BY 'TROQUE_POR_UMA_SENHA_FORTE';
GRANT SELECT, INSERT, UPDATE, DELETE ON souzax_financas.* TO 'souzax_app'@'%';
FLUSH PRIVILEGES;

USE souzax_financas;

-- Quem pode entrar. A senha é guardada só como hash (password_hash do PHP), nunca em texto.
CREATE TABLE IF NOT EXISTS usuarios (
    id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nome          VARCHAR(60)  NOT NULL,
    login         VARCHAR(60)  NOT NULL UNIQUE,
    senha_hash    VARCHAR(255) NOT NULL,
    ativo         TINYINT(1)   NOT NULL DEFAULT 1,
    criado_em     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Erros de senha por IP, para bloquear tentativas em sequência (o IP é guardado como hash).
CREATE TABLE IF NOT EXISTS tentativas_login (
    ip_hash       CHAR(64)     NOT NULL PRIMARY KEY,
    erros         SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    bloqueado_ate DATETIME     NULL,
    atualizado_em DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Histórico de entradas e saídas.
CREATE TABLE IF NOT EXISTS acessos (
    id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT UNSIGNED NULL,
    evento     ENUM('entrou', 'saiu', 'senha_errada', 'bloqueado') NOT NULL,
    ip_hash    CHAR(64)     NOT NULL,
    navegador  VARCHAR(200) NULL,
    criado_em  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_acessos_usuario (usuario_id, criado_em),
    CONSTRAINT fk_acessos_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Primeiro usuário: gere o hash com
--   php -r "echo password_hash('SUA_SENHA', PASSWORD_DEFAULT), PHP_EOL;"
-- e cole no lugar de COLE_AQUI_O_HASH.
-- INSERT INTO usuarios (nome, login, senha_hash) VALUES ('Seu nome', 'seu.login', 'COLE_AQUI_O_HASH');

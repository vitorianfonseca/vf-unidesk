-- A cor das cadeiras tinha DEFAULT '#3b82f6' (azul), herdado do template de
-- onde o projeto nasceu. Isso impedia o comportamento desenhado na UI: quando
-- color e nulo, a cadeira usa a cor do tema atual ("Cor do tema (adapta-se ao
-- tema atual)"). Como a base de dados nunca deixava o valor ficar nulo, o
-- fallback nunca corria e todas as cadeiras apareciam azuis.

ALTER TABLE subjects ALTER COLUMN color DROP DEFAULT;

-- Cadeiras que ficaram com o azul do default nunca tiveram cor escolhida
-- pelo utilizador; passam a seguir o tema.
UPDATE subjects SET color = NULL WHERE color = '#3b82f6';

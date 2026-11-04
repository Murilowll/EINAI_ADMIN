# -*- coding: utf-8 -*-
"""
Versiona CSS e JS pelo hash do conteúdo.

RODAR SEMPRE ANTES DE PUBLICAR, toda vez que um destes arquivos mudar:
  - assets/css/styles.css   (site institucional e páginas de curso)
  - styleadmin.css          (painel / CRM)
  - scriptadmin.js          (painel / CRM)

    python versionar-css.py

Sem isso, o navegador continua servindo o arquivo antigo que já guardou
(a Hostinger manda guardar CSS e JS por 7 dias) — o problema clássico de
"alterei e não mudou nada". No painel isso é pior: o admin.html chega novo
e o scriptadmin.js velho, então aparece aba nova sem nada funcionando nela.
"""
import glob
import hashlib
import io
import re

# arquivo versionado -> páginas que apontam para ele
ALVOS = [
    ('assets/css/styles.css', glob.glob('*.html') + glob.glob('links/*.html')),
    ('styleadmin.css', ['admin.html']),
    ('scriptadmin.js', ['admin.html']),
    ('workshop/assets/anim.js', ['workshop/index.html']),
    ('workshop/assets/page.js', ['workshop/index.html']),
    ('workshop/assets/crm.js', ['workshop/index.html']),
]

alterados = set()
for caminho, paginas in ALVOS:
    versao = hashlib.md5(io.open(caminho, 'rb').read()).hexdigest()[:8]
    nome = re.escape(caminho.split('/')[-1])
    padrao = re.compile(nome + r'\?v=[A-Za-z0-9]+')
    for arquivo in paginas:
        # newline='' preserva o fim de linha original (CRLF)
        texto = io.open(arquivo, encoding='utf-8', newline='').read()
        novo = padrao.sub(caminho.split('/')[-1] + '?v=' + versao, texto)
        if novo != texto:
            io.open(arquivo, 'w', encoding='utf-8', newline='').write(novo)
            alterados.add(arquivo)
    print('versao de ' + caminho + ': ' + versao)

if alterados:
    print('paginas atualizadas: ' + ', '.join(sorted(alterados)))
else:
    print('nenhuma pagina precisou mudar (ja estavam na versao atual)')

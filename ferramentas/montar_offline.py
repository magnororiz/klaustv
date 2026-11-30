#!/usr/bin/env python3
"""Monta o Scout 4.0 OFFLINE (um arquivo HTML só) a partir do scout.html do site.
Uso: python3 ferramentas/montar_offline.py   (rodar na raiz do repositório)
Gera: scout-offline.html
Para renovar o banco (ex.: temporada 2027): atualizar ferramentas/banco_offline_extra.json
(ou usar o botão 🔄 Atualizar banco dentro do próprio arquivo, com internet)."""
import base64, io, json, os, re, sys
from PIL import Image

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = lambda *p: os.path.join(R, *p)
s = open(F('scout.html'), encoding='utf-8').read()

def sub1(pat, rep, txt, flags=0, nome=''):
    novo, n = re.subn(pat, rep, txt, count=1, flags=flags)
    if n != 1: sys.exit('Não achei: ' + (nome or pat[:60]))
    return novo

def png64(arq, lado=None):
    im = Image.open(F(arq)).convert('RGBA')
    if lado: im.thumbnail((lado, lado))
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()

# 1) banco de dados: o que está no Montar Jogo + o que veio do site hoje
mj = open(F('montar-jogo.html'), encoding='utf-8').read()
D = json.loads(re.search(r'const KT_DADOS = (\{.*?\});\n', mj, re.S).group(1))
X = json.load(open(F('ferramentas', 'banco_offline_extra.json'), encoding='utf-8'))
for cat, times in X.get('add', {}).items():
    for sig, atl in times.items():
        lst = D['elencos'].setdefault(cat, {}).setdefault(sig, [])
        regs = {a[0] for a in lst}
        lst += [a for a in atl if a[0] not in regs]
        lst.sort(key=lambda a: a[1])
BASE = {'atualizado': X.get('atualizado', ''), 'ordem': D['ordem'], 'elencos': D['elencos'], 'equipes': D['equipes'],
        'ginasios': D.get('ginasios', []), 'cam': X.get('cam', {}), 'ap': X.get('ap', {}), 'ult': X.get('ult', {})}
ESC = {f[:-4]: png64('escudos/' + f, 120) for f in sorted(os.listdir(F('escudos'))) if f.endswith('.png')}

# 2) tira a trava de login e o menu do site
s = sub1(r"<script>\n\(function\(\)\{\n var d=document\.documentElement; d\.classList\.add\('ktTravado'\);.*?</script>", '', s, re.S, 'trava de login')
s = sub1(r'<nav class="ktFaixa">.*?</nav>', '<nav class="ktFaixa ktoFaixa"><span>🔌 SCOUT 4.0 OFFLINE · funciona sem internet · tudo fica guardado neste computador</span></nav>', s, re.S, 'menu')
s = s.replace('<title>Klaus TV · Scout 4.0</title>', '<title>Klaus TV · Scout 4.0 OFFLINE</title>')
s = sub1(r'<a class="marca" href="index.html">', '<a class="marca" href="#">', s)
s = s.replace('<small>Basket RJ Stats PRO 4.0</small>', '<small>Basket RJ Stats PRO 4.0 · OFFLINE</small>')

# 3) imagens dentro do arquivo
s = s.replace('src="cristo.png"', 'src="' + png64('cristo.png', 300) + '"')
s = s.replace('src="bola.png"', 'src="' + png64('bola.png', 280) + '"')
s = re.sub(r'<link rel="icon"[^>]*>|<link rel="apple-touch-icon"[^>]*>', '', s)
s = s.replace('<meta charset="UTF-8">', '<meta charset="UTF-8"><link rel="icon" href="' + png64('favicon-32.png') + '">', 1)
s = sub1(r"\('escudos/'\+encodeURIComponent\(tm\.sigla\|\|''\)\+'\.png'\)", "KTO_escudo(tm.sigla,t)", s, 0, 'escudo')

# 4) servidor local no lugar do Apps Script
s = sub1(r"async function kt_apiSc\(d\)\{.*?\n", "async function kt_apiSc(d){ return KTO_api(d); }\n", s, 0, 'kt_apiSc')
s = s.replace("'📡 Enviado ao Ao vivo às '", "'💾 Guardado neste computador às '")
s = s.replace("O Ao vivo já mostra JOGO FINALIZADO.", "O arquivo do jogo vai ser baixado.")

# 5) súmula dentro do arquivo · mapa do rodapé desligado
s = s.replace('<script src="sumula.js"></script>', '<script>\n' + open(F('sumula.js'), encoding='utf-8').read() + '\n</script>')
s = sub1(r'<footer class="ktFooter">.*?</footer>', '<footer class="ktoRodape">© 2026 <b>Klaus TV</b> · klaustv.com · Basket RJ Stats PRO 4.0 · versão OFFLINE<iframe id="ktMapa" src="about:blank" hidden></iframe><span id="ktLocalNome" hidden></span></footer>', s, re.S, 'rodapé')

# 6) peças do offline
dados = '<script>const KTO_BASE=' + json.dumps(BASE, ensure_ascii=False, separators=(',', ':')) + ';\nconst KTO_ESC=' + json.dumps(ESC, separators=(',', ':')) + ';</script>\n'
js = '<script>\n' + open(F('ferramentas', 'offline.js'), encoding='utf-8').read() + '\n</script>\n'
s = sub1(r'<!--ktJMjs--><script>', lambda m: dados + js + m.group(0), s, 0, 'ktJMjs')
barra = open(F('ferramentas', 'offline_barra.html'), encoding='utf-8').read()
s = sub1(r'<div id="ktJMmsg" class="ktJMmsg"></div>\n</div><!--/ktJogoMontado-->', lambda m: m.group(0).replace('</div><!--/ktJogoMontado-->', barra + '</div><!--/ktJogoMontado-->'), s, 0, 'painel')
modal = open(F('ferramentas', 'offline_modal.html'), encoding='utf-8').read()
i = s.rindex('</body>'); s = s[:i] + modal + s[i:]

open(F('scout-offline.html'), 'w', encoding='utf-8').write(s)
print('scout-offline.html', round(len(s.encode()) / 1024), 'KB ·', sum(len(t) for c in BASE['elencos'].values() for t in c.values()), 'atletas ·', len(ESC), 'escudos')

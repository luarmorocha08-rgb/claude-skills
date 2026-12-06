"""Fotos do painel da barbearia para o reel TESTE (I03): a página inteira no tamanho do celular (390 px, 3x),
nas duas versões:

    limpo  o painel de hoje (PAINEL BARBEARIA\\painel.html, com a linha [hidden]{display:none!important})
    bug    o mesmo painel SEM essa linha: o que apareceu em 13/11, ao abrir o arquivo solto para gravar
           (folha "Caixa fechado" por cima de tudo, "Ver fechamento/Reabrir", formulários de gasto e de retirada)

Mesma data e hora da gravação do reel PAINEL (sex 13/11/2026, 15h02), versículo e som desligados.
Saída: public/teste/limpo.jpg, public/teste/bug.jpg e src/reels/teste/fotos.ts (altura e retângulos, em px de CSS).

    py -3.12 -I src/reels/teste/fotos_painel.py
"""
import json
from datetime import datetime
from pathlib import Path

from playwright.sync_api import sync_playwright

AQUI = Path(__file__).resolve().parent
REEL = AQUI.parents[2]
FONTE = Path(r"C:\Users\Kaio delfino\Desktop\OBSIDIAN - CEREBRO 2\PAINEL BARBEARIA\painel.html")
SAIDA = REEL / "public" / AQUI.name  # public/<slug>/
CORRECAO = "[hidden]{display:none!important}"
INI = "try{localStorage.setItem('painel-barbearia:prefs',JSON.stringify({oculto:false,som:false,versiculo:false}))}catch(e){}"
SEL = [".heroi", ".folha", "#folhaFundo", "#formGasto", "#chipsGasto", "#fechadoInfo", "#formRet", "#btnRetirar", ".sextou",
       "#abas", "#listaServicos", "#deslize", ".topo"]


def main():
    SAIDA.mkdir(parents=True, exist_ok=True)
    corpo = FONTE.read_text(encoding="utf-8")
    assert corpo.count(CORRECAO) == 1, "a linha da correção mudou no painel"
    versoes = {"limpo": corpo, "bug": corpo.replace(CORRECAO, "")}
    meta = {}
    with sync_playwright() as p:
        nav = p.chromium.launch()
        for nome, html in versoes.items():
            arq = AQUI / f"_painel_{nome}.html"
            arq.write_text('<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">'
                           '<meta name="viewport" content="width=device-width, initial-scale=1"></head><body>'
                           + html + "</body></html>", encoding="utf-8")
            ctx = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=3, locale="pt-BR",
                                  timezone_id="America/Sao_Paulo")
            pg = ctx.new_page()
            pg.clock.install(time=datetime(2026, 11, 13, 15, 2, 0))
            pg.add_init_script(INI)
            pg.goto(arq.as_uri())
            pg.evaluate("document.fonts.ready.then(()=>1)")
            pg.clock.run_for(4000)  # o número rolando e as palhetas param
            pg.wait_for_timeout(300)
            rets = {}
            for s in SEL:
                r = pg.evaluate(f"(()=>{{const e=document.querySelector('{s}');if(!e)return null;const r=e.getBoundingClientRect();"
                                f"return r.width&&r.height?{{x:r.x,y:r.y+scrollY,w:r.width,h:r.height}}:null}})()")
                if r:
                    rets[s] = {k: round(v, 1) for k, v in r.items()}
            h = pg.evaluate("document.documentElement.scrollHeight")
            pg.screenshot(path=str(SAIDA / f"{nome}.jpg"), full_page=True, type="jpeg", quality=90)
            meta[nome] = {"h": h, "rets": rets}
            print(nome, h, sorted(rets))
            ctx.close()
            arq.unlink()
        nav.close()
    (AQUI / "fotos.ts").write_text("// gerado por fotos_painel.py\nexport const FOTO: Record<string, { h: number; rets: Record<string, "
                                   "{ x: number; y: number; w: number; h: number }> }> = " + json.dumps(meta) + ";\n", encoding="utf-8")


if __name__ == "__main__":
    main()

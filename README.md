# Farnosť Šaľa – nová webstránka

Statická stránka (HTML, CSS, JavaScript) zverejnená na GitHub Pages.
Program svätých omší a príležitostné oznamy sa automaticky preberajú
z [farnostsala.sk/porad_bohosluzeb](https://www.farnostsala.sk/porad_bohosluzeb).

## Štruktúra

| Súbor / priečinok | Čo obsahuje |
|---|---|
| `index.html` | obsah stránky |
| `css/style.css` | vzhľad |
| `js/main.js` | interaktivita, odpočet, program, záložný program |
| `data/program.json` | aktuálny program – **vytvára ho skript, ručne neupravovať** |
| `scripts/update_program.py` | stiahne oznamy z farnostsala.sk a uloží `data/program.json` |
| `.github/workflows/deploy.yml` | automatická aktualizácia a zverejnenie na GitHube |

## Prvé zverejnenie na GitHub Pages

1. Na [github.com](https://github.com) vytvorte nový repozitár (napr. `farnost-sala`),
   **verejný** (Pages pre súkromné repozitáre vyžaduje platený účet).
2. V repozitári kliknite na **Add file → Upload files** a pretiahnite doň
   **všetky súbory a priečinky** z tohto priečinka okrem `.claude`
   (vrátane priečinka `.github` – ak ho v Prieskumníkovi nevidíte, zapnite
   *Zobraziť → Skryté položky*). Potvrďte **Commit changes** do vetvy `main`.
3. **Settings → Pages → Build and deployment → Source:** zvoľte **GitHub Actions**.
4. **Actions** → *Aktualizácia a nasadenie stránky* → **Run workflow**.
   Po 1–2 minútach bude stránka na adrese
   `https://<vaše-meno>.github.io/farnost-sala/`.

Ak by krok „Uložiť zmenený program“ zlyhal s chybou oprávnenia:
**Settings → Actions → General → Workflow permissions → Read and write permissions**.

## Ako často sa program aktualizuje

Automaticky 4× denne (približne o 5:00, 11:00, 17:00 a 21:00), pri každej
zmene súborov v repozitári a kedykoľvek ručne cez **Actions → Run workflow**.
Ak sa na farnostsala.sk nič nezmenilo, nič sa neukladá.

> GitHub plánované spúšťania niekedy o pár minút oneskorí a pri repozitári
> bez akejkoľvek aktivity 60 dní ich vypne – vtedy stačí v záložke Actions
> kliknúť na **Enable workflow**.

## Vlastná doména (napr. farnostsala.sk)

**Settings → Pages → Custom domain** – zadajte doménu a u správcu domény
nastavte DNS podľa [návodu GitHubu](https://docs.github.com/pages/configuring-a-custom-domain-for-your-github-pages-site).

## Lokálne spustenie

```powershell
python scripts/update_program.py
python -m http.server 5510
```

Potom otvorte <http://localhost:5510>. (Priamo otvorený `index.html` zo
súboru nevie načítať `data/program.json` a zobrazí záložný program.)

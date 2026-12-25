# Melbread
Ricette aperte, lievito madre, temperature e il perché di ogni passaggio. Italiano, norvegese, inglese.

Il progetto Supabase "melbread" (Stoccolma) è pronto e collegato in `js/config.js`. È separato da Melbook: eliminare un account qui non tocca l'altro. `supabase/schema.sql` e `supabase/book.sql` servono solo per ricrearlo.

Per aprire l'app:
1. Pubblicare questa cartella su GitHub Pages.
2. Supabase > Authentication > URL Configuration: indirizzo dell'app come Site URL e tra i Redirect URLs.
3. Supabase > Authentication: password minima di 10 caratteri. Per utenti veri serve un invio e-mail proprio (SMTP), quello incluso è solo per le prove.
4. Completare `privacy.html`.

I testi del libro non stanno in questa cartella: sono in una tabella protetta, e chi ha un account riceve solo i passaggi che rispondono alla sua domanda.

Le domande libere: dove c'è Claude risponde Claude, usando solo i testi dell'app. Altrove risponde la ricerca interna, anche senza rete.

`js/core.js` calcoli, `js/recipes.js` scheletri, `js/steps.js` passaggi e cotture, `js/why.js` i perché, `js/tips.js` gli aiuti. Prove: `npm test`.

# Melbread
Ricette aperte, lievito madre, temperature e il perché di ogni passaggio. Italiano, norvegese, inglese.

Il progetto Supabase "melbread" (Stoccolma) è pronto e collegato in `js/config.js`. È separato da Melbook: eliminare un account qui non tocca l'altro. `supabase/schema.sql` e `supabase/book.sql` servono solo per ricrearlo.

Online su GitHub Pages. Indirizzo, contatto e informativa privacy sono impostati.

Prima di aprirla a molti: un invio e-mail proprio (SMTP) in Supabase > Authentication, e l'accordo sul trattamento dei dati (DPA) da accettare nel pannello Supabase. Se cambia quello che l'app raccoglie, aggiornare `js/privacy.js` e la data.

I testi del libro non stanno in questa cartella: sono in una tabella protetta, e chi ha un account riceve solo i passaggi che rispondono alla sua domanda.

Le domande libere: dove c'è Claude risponde Claude, usando solo i testi dell'app. Altrove risponde la ricerca interna, anche senza rete.

`js/core.js` calcoli, `js/recipes.js` scheletri, `js/steps.js` passaggi e cotture, `js/why.js` i perché, `js/tips.js` gli aiuti. Prove: `npm test`.

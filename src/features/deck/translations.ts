import type { DeckCopy } from "./content";

export const localizedDecks: Record<"es" | "de" | "fr" | "it", DeckCopy> = {
  es: {
    controls: {
      previous: "Anterior",
      next: "Siguiente",
      slide: "Diapositiva",
      print: "Imprimir presentación",
      source: "Fuente",
      openWorkspace: "Abrir el espacio de trabajo",
      contents: "Diapositivas",
    },
    slides: [
      {
        short: "Reto",
        title: "¿Qué facturas puede pagar Elsinore?",
        body: "Foster lee la factura, consulta el registro de la empresa y deja constancia de los motivos para que el equipo de contabilidad autorice o retenga el pago.",
        items: [
          { value: "400", label: "Facturas de entrenamiento etiquetadas" },
          { value: "200", label: "Facturas de prueba sin etiquetar" },
          { value: "4", label: "Idiomas de las facturas" },
        ],
        note: "Artificialy proporciona facturas sintéticas en alemán, francés, italiano e inglés.",
      },
      {
        short: "Método",
        title: "Del campo impreso a la decisión de pago",
        body: "Apertus v1.5 8B lee lo que se ve en la página. La consulta por separado del registro permite distinguir lo que está impreso de lo que ya sabe la empresa.",
        items: [
          { value: "01", label: "Convertir la página en imagen y leer el texto visible mediante OCR" },
          { value: "02", label: "Comprobar los datos del proveedor en SQLite" },
          { value: "03", label: "Devolver los campos impresos e indicar si procede pagar o retener el pago" },
        ],
        note: "El procesamiento de facturas se ejecutó en una tarea privada de desarrollo en Azure. Queda pendiente la prueba de aceptación en las instalaciones del cliente.",
      },
      {
        short: "Prueba controlada",
        title: "Consultar el registro por separado mejoró los resultados en ocho casos de texto",
        body: "La consulta conjunta y la extracción por separado usaron los mismos pesos del modelo 8B con ocho casos creados por el equipo. Cada caso incluía cuatro campos y una decisión.",
        items: [
          { value: "1/8", label: "Casos con los cuatro campos y la decisión correctos mediante una consulta conjunta" },
          { value: "8/8", label: "Casos con los cuatro campos y la decisión correctos mediante extracción separada y reglas fijas" },
          { value: "4/4", label: "Pagos que debían retenerse y que el proceso por etapas detectó" },
        ],
        note: "La comparación cambió a la vez la consulta, el formato de salida exigido y el método de decisión. El resultado corresponde a estos ocho casos de texto.",
      },
      {
        short: "Prueba con PDF",
        title: "Dos pruebas con PDF mostraron cuándo hace falta revisar",
        body: "Dos PDF creados por el equipo, compuestos solo de imágenes, pasaron por OCR, inferencia real con Apertus y consulta de SQLite. El modelo pasó por alto el identificador del proveedor en la factura que debía pagarse.",
        items: [
          { value: "15/15", label: "Campos exactos en la factura cuyo pago se retuvo correctamente" },
          { value: "13/15", label: "Campos exactos en la factura cuyo pago se retuvo por error" },
          { value: "1/2", label: "Decisiones de pago correctas" },
        ],
        note: "Con el modelo ya cargado, pasar de PDF a CSV llevó 17,445 y 21,575 segundos, respectivamente. Los recuentos incluyen los campos que debían quedar vacíos.",
      },
      {
        short: "Piloto",
        title: "Probemos Foster con un equipo de cuentas por pagar",
        body: "Buscamos un equipo para una prueba piloto supervisada en sus instalaciones. Antes de decidir sobre el pago, sus integrantes podrán comprobar en la factura el origen de cada campo y aclarar cualquier duda sobre la identidad del proveedor.",
        items: [
          { value: "01", label: "Procesar dentro de la red del cliente los PDF de proveedores reservados para evaluación" },
          { value: "02", label: "Registrar por idioma los pagos autorizados o retenidos por error" },
          { value: "03", label: "Comparar la puntuación ponderada de los campos y la exactitud equilibrada de las decisiones" },
        ],
        note: "Los casos de prueba demuestran el funcionamiento del proceso. La puesta en producción requiere una prueba de aceptación del cliente y una evaluación independiente con facturas.",
      },
    ],
  },
  de: {
    controls: {
      previous: "Zurück",
      next: "Weiter",
      slide: "Folie",
      print: "Präsentation drucken",
      source: "Quelle",
      openWorkspace: "Arbeitsbereich öffnen",
      contents: "Folien",
    },
    slides: [
      {
        short: "Aufgabe",
        title: "Welche Rechnungen kann Elsinore bezahlen?",
        body: "Foster liest die Rechnung, gleicht sie mit den internen Firmendaten ab und hält fest, weshalb die Buchhaltung die Zahlung freigeben oder zurückstellen sollte.",
        items: [
          { value: "400", label: "Trainingsrechnungen mit Referenzdaten" },
          { value: "200", label: "Testrechnungen ohne Referenzdaten" },
          { value: "4", label: "Rechnungssprachen" },
        ],
        note: "Artificialy stellt synthetische Rechnungen auf Deutsch, Französisch, Italienisch und Englisch bereit.",
      },
      {
        short: "Verfahren",
        title: "Vom gedruckten Rechnungsfeld zum Zahlungsentscheid",
        body: "Apertus v1.5 8B liest die sichtbare Rechnungsseite. Der separate Abgleich mit dem Firmenregister macht nachvollziehbar, welche Angaben auf der Rechnung stehen und welche aus dem Register stammen.",
        items: [
          { value: "01", label: "Seite als Bild rendern und den sichtbaren Text per OCR erfassen" },
          { value: "02", label: "Lieferantendaten mit dem SQLite-Register abgleichen" },
          { value: "03", label: "Gedruckte Feldwerte ausgeben und Zahlung freigeben oder zurückstellen" },
        ],
        note: "Die Rechnungsverarbeitung lief in einer privaten Azure-Entwicklungsumgebung. Der Abnahmetest vor Ort steht noch aus.",
      },
      {
        short: "Kontrollierter Versuch",
        title: "Ein separater Registerabgleich verbesserte das Ergebnis in acht Textfällen",
        body: "Die gemeinsame Modellabfrage und das zweistufige Verfahren nutzten dieselben 8B-Modellgewichte und dieselben acht vom Team erstellten Textfälle. Pro Fall wurden vier Felder und ein Zahlungsentscheid geprüft.",
        items: [
          { value: "1/8", label: "Fälle mit korrekten Feldern und korrektem Entscheid bei einer gemeinsamen Modellabfrage" },
          { value: "8/8", label: "Fälle mit korrekten Feldern und korrektem Entscheid bei getrennter Extraktion und festen Prüfregeln" },
          { value: "4/4", label: "Vom zweistufigen Verfahren korrekt zurückgestellte Zahlungen" },
        ],
        note: "Modellabfrage, Ausgabeformat und Entscheidungsverfahren änderten sich gemeinsam. Der Vergleich bezieht sich auf diese acht Textfälle.",
      },
      {
        short: "PDF-Test",
        title: "Zwei PDF-Testläufe zeigen, wo eine manuelle Prüfung nötig ist",
        body: "Zwei vom Team erstellte Bild-PDFs durchliefen OCR, eine Live-Inferenz mit Apertus und den SQLite-Abgleich. Bei der zahlbaren Rechnung übersah das Modell die Lieferanten-ID.",
        items: [
          { value: "15/15", label: "Exakt erfasste Felder auf der korrekt zurückgestellten Rechnung" },
          { value: "13/15", label: "Exakt erfasste Felder auf der irrtümlich zurückgestellten Rechnung" },
          { value: "1/2", label: "Korrekte Zahlungsentscheide" },
        ],
        note: "Bei bereits geladenem Modell dauerte die Verarbeitung vom PDF bis zur CSV-Datei 17,445 bzw. 21,575 Sekunden. Erwartungsgemäss leere Felder zählen als korrekt.",
      },
      {
        short: "Pilotprojekt",
        title: "Foster mit einem Team der Kreditorenbuchhaltung testen",
        body: "Wir suchen ein Team für einen begleiteten Pilotversuch vor Ort. Mitarbeitende können den Beleg für jeden Feldwert prüfen und unklare Lieferantenzuordnungen vor dem Zahlungsentscheid klären.",
        items: [
          { value: "01", label: "Für die Auswertung reservierte Lieferanten-PDFs im Kundennetz verarbeiten" },
          { value: "02", label: "Fälschlich freigegebene und zurückgestellte Zahlungen je Sprache erfassen" },
          { value: "03", label: "Gewichtete Feldbewertung und ausgewogene Entscheidungsgenauigkeit vergleichen" },
        ],
        note: "Die Testfälle belegen den Ablauf. Für den Produktivbetrieb sind ein Abnahmetest beim Kunden und eine unabhängige Bewertung der Rechnungsergebnisse erforderlich.",
      },
    ],
  },
  fr: {
    controls: {
      previous: "Précédente",
      next: "Suivante",
      slide: "Diapositive",
      print: "Imprimer la présentation",
      source: "Source",
      openWorkspace: "Ouvrir l’espace de travail",
      contents: "Diapositives",
    },
    slides: [
      {
        short: "Défi",
        title: "Quelles factures Elsinore peut-elle payer ?",
        body: "Foster lit la facture, consulte le registre de l’entreprise et consigne les raisons de la payer ou de suspendre le paiement.",
        items: [
          { value: "400", label: "Factures d’entraînement étiquetées" },
          { value: "200", label: "Factures de test sans étiquette" },
          { value: "4", label: "Langues de facturation" },
        ],
        note: "Artificialy fournit des factures synthétiques en allemand, en français, en italien et en anglais.",
      },
      {
        short: "Méthode",
        title: "Du champ imprimé à la décision de paiement",
        body: "Apertus v1.5 8B lit ce qui est visible sur la page. La consultation séparée du registre permet de distinguer les mentions imprimées des informations dont dispose l’entreprise.",
        items: [
          { value: "01", label: "Convertir la page en image et lire le texte visible par reconnaissance optique" },
          { value: "02", label: "Vérifier le fournisseur dans la base SQLite" },
          { value: "03", label: "Renvoyer les champs imprimés et indiquer s’il faut payer ou suspendre le paiement" },
        ],
        note: "Le traitement des factures a été exécuté dans un environnement de développement privé sur Azure. Le test de réception sur site reste à réaliser.",
      },
      {
        short: "Essai contrôlé",
        title: "Consulter le registre à part a amélioré les résultats sur huit cas textuels",
        body: "L’équipe a conçu huit cas comportant chacun quatre champs et une décision. La requête unique et le traitement en deux étapes ont utilisé les mêmes poids du modèle 8B sur ces huit cas.",
        items: [
          { value: "1/8", label: "Cas où les quatre champs et la décision étaient corrects avec une requête unique" },
          { value: "8/8", label: "Cas où les quatre champs et la décision étaient corrects avec une extraction séparée suivie de contrôles fixes" },
          { value: "4/4", label: "Paiements à suspendre repérés par le traitement en deux étapes" },
        ],
        note: "La comparaison fait varier à la fois la requête, le format de sortie exigé et la méthode de décision. Elle porte sur ces huit cas textuels.",
      },
      {
        short: "Essai sur PDF",
        title: "Deux essais sur PDF montrent quand une vérification humaine s’impose",
        body: "Deux PDF créés par l’équipe et composés uniquement d’images ont été traités par reconnaissance optique, puis par inférence avec Apertus et consultation de SQLite. Sur la facture payable, le modèle a manqué l’identifiant du fournisseur.",
        items: [
          { value: "15/15", label: "Champs exacts sur la facture dont le paiement a été suspendu à juste titre" },
          { value: "13/15", label: "Champs exacts sur la facture payable dont le paiement a été suspendu à tort" },
          { value: "1/2", label: "Décisions de paiement correctes" },
        ],
        note: "Une fois le modèle chargé, le passage du PDF au CSV a pris respectivement 17,445 et 21,575 secondes. Le décompte des champs exacts inclut ceux qui devaient rester vides.",
      },
      {
        short: "Pilote",
        title: "Testons Foster avec un service de comptabilité fournisseurs",
        body: "Nous cherchons une équipe pour mener un projet pilote supervisé sur site. Avant de statuer sur un paiement, les personnes chargées du contrôle peuvent vérifier l’origine de chaque champ et lever les doutes sur l’identité du fournisseur.",
        items: [
          { value: "01", label: "Traiter sur le réseau du client les PDF de fournisseurs réservés à l’évaluation" },
          { value: "02", label: "Suivre, pour chaque langue, les paiements autorisés ou suspendus à tort" },
          { value: "03", label: "Comparer le score pondéré des champs et l’exactitude équilibrée des décisions" },
        ],
        note: "Les cas de test valident le fonctionnement de la chaîne de traitement. La mise en production exige un test de réception chez le client et une évaluation indépendante sur des factures.",
      },
    ],
  },
  it: {
    controls: {
      previous: "Precedente",
      next: "Successiva",
      slide: "Diapositiva",
      print: "Stampa la presentazione",
      source: "Fonte",
      openWorkspace: "Apri l’area di lavoro",
      contents: "Diapositive",
    },
    slides: [
      {
        short: "La sfida",
        title: "Quali fatture può pagare Elsinore?",
        body: "Foster legge la fattura, consulta il registro aziendale e documenta i motivi per cui l’operatore dovrebbe autorizzare o sospendere il pagamento.",
        items: [
          { value: "400", label: "Fatture di addestramento con etichetta" },
          { value: "200", label: "Fatture di test senza etichetta" },
          { value: "4", label: "Lingue delle fatture" },
        ],
        note: "Artificialy fornisce fatture sintetiche in tedesco, francese, italiano e inglese.",
      },
      {
        short: "Metodo",
        title: "Dal dato stampato alla decisione di pagamento",
        body: "Apertus v1.5 8B legge il contenuto visibile della pagina. Consultare il registro in un secondo momento permette di distinguere ciò che compare sulla fattura da ciò che l’azienda sa già.",
        items: [
          { value: "01", label: "Generare un’immagine della pagina e leggere il testo visibile con l’OCR" },
          { value: "02", label: "Verificare il fornitore nel database SQLite" },
          { value: "03", label: "Restituire i campi stampati e indicare se autorizzare o sospendere il pagamento" },
        ],
        note: "Abbiamo eseguito il flusso in un ambiente di sviluppo privato su Azure. Resta da effettuare il collaudo presso il cliente.",
      },
      {
        short: "Prova controllata",
        title: "Consultare il registro separatamente ha migliorato i risultati su otto casi testuali",
        body: "Abbiamo confrontato un unico prompt con un flusso che estrae prima i dati della fattura. Entrambi hanno usato gli stessi pesi del modello 8B sugli stessi otto casi scritti dal team. Ogni caso comprendeva quattro campi e una decisione.",
        items: [
          { value: "1/8", label: "Casi con tutti i campi e la decisione corretti usando un unico prompt" },
          { value: "8/8", label: "Casi con tutti i campi e la decisione corretti usando estrazione separata e regole fisse" },
          { value: "4/4", label: "Pagamenti da sospendere individuati dal flusso in due fasi" },
        ],
        note: "La prova ha variato insieme il prompt, il formato di risposta richiesto e il metodo decisionale. I risultati si riferiscono agli otto casi testuali esaminati.",
      },
      {
        short: "Prova sui PDF",
        title: "Due prove su PDF hanno mostrato dove serve una verifica umana",
        body: "Abbiamo elaborato due PDF composti soltanto da immagini, creati dal team, usando OCR, inferenza con Apertus e SQLite. Nella fattura da pagare, il modello non ha rilevato l’identificativo del fornitore.",
        items: [
          { value: "15/15", label: "Campi esatti sulla fattura il cui pagamento è stato sospeso correttamente" },
          { value: "13/15", label: "Campi esatti sulla fattura il cui pagamento è stato sospeso per errore" },
          { value: "1/2", label: "Decisioni di pagamento corrette" },
        ],
        note: "Con il modello già caricato, il passaggio da PDF a CSV ha richiesto rispettivamente 17,445 e 21,575 secondi. Il conteggio comprende i campi correttamente lasciati vuoti.",
      },
      {
        short: "Progetto pilota",
        title: "Sperimentare Foster con chi si occupa della contabilità fornitori",
        body: "Cerchiamo un’azienda per una sperimentazione supervisionata sulla sua infrastruttura. Prima di decidere sul pagamento, gli addetti possono verificare i dati sulla fattura e chiarire le corrispondenze dubbie nel registro fornitori.",
        items: [
          { value: "01", label: "Elaborare nella rete aziendale i PDF dei fornitori riservati alla valutazione" },
          { value: "02", label: "Registrare per ogni lingua i pagamenti autorizzati o sospesi per errore" },
          { value: "03", label: "Confrontare il punteggio ponderato dei campi e l’accuratezza bilanciata delle decisioni" },
        ],
        note: "I casi di prova dimostrano il funzionamento del flusso. Per la messa in produzione servono un collaudo presso il cliente e una valutazione indipendente dei risultati sulle fatture.",
      },
    ],
  },
};

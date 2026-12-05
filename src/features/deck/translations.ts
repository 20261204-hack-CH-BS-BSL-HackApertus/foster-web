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
      demo: "Ver la demo de un minuto",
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
        short: "Datos de entrenamiento",
        title: "Separar los proveedores antes de crear variantes de las facturas",
        body: "Agrupamos por proveedor las 400 facturas etiquetadas de la organización y repartimos los grupos entre entrenamiento y validación. Solo para el entrenamiento creamos una segunda versión con los mismos datos impresos y un formato distinto.",
        items: [
          { value: "322", label: "Facturas originales de entrenamiento" },
          { value: "78", label: "Facturas originales de validación" },
          { value: "644", label: "Ejemplos de entrenamiento tras el cambio de formato" },
        ],
        note: "Las 78 facturas de validación se conservaron intactas. Cada grupo de proveedores identificado quedó en un solo conjunto.",
      },
      {
        short: "Evaluación de decisiones",
        title: "Foster-One detectó un pago más que debía retenerse",
        body: "Con 32 casos sintéticos y una GPU NVIDIA H200, entrenamos un adaptador de 4097 parámetros manteniendo fijos los pesos de Apertus en BF16. Lo probamos con otros 16 casos de cuatro emisores distintos.",
        items: [
          { value: "10/16", label: "Decisiones correctas del modelo base Apertus v1.5 8B" },
          { value: "11/16", label: "Decisiones correctas de Foster-One tras volver a cargar el adaptador" },
          { value: "16/16", label: "Decisiones correctas de cada modelo de comparación alojado, Gemini 4 Carbon y Gemini Decision 1" },
        ],
        note: "En la H200, las retenciones detectadas pasaron de 2/8 a 3/8. Otro adaptador NF4, entrenado en una T4 con datos del organizador, bajó de 18/32 a 17/32 aciertos en sus registros de validación y de 9/16 a 8/16 en los mismos casos sintéticos.",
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
        note: "Kaggle puntúa conjuntamente la extracción de los campos impresos y las decisiones de pago. Las cifras de esta presentación proceden de mediciones internas.",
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
      demo: "Einminütige Demo ansehen",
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
        short: "Trainingsdaten",
        title: "Erst nach Lieferant aufteilen, dann die Trainingsdaten erweitern",
        body: "Wir gruppierten die 400 mit Referenzwerten versehenen Rechnungen des Veranstalters nach Lieferant und teilten die Gruppen in Trainings- und Validierungsdaten auf. Nur für die Trainingsrechnungen erstellten wir eine zweite Darstellung derselben gedruckten Angaben.",
        items: [
          { value: "322", label: "Originalrechnungen für das Training" },
          { value: "78", label: "Originalrechnungen für die Validierung" },
          { value: "644", label: "Trainingsbeispiele nach der Neuformatierung" },
        ],
        note: "Alle 78 Validierungsrechnungen blieben unverändert. Jede identifizierte Lieferantengruppe kam in genau einem der beiden Datensätze vor.",
      },
      {
        short: "Zahlungsentscheide",
        title: "Foster-One stellte insgesamt eine Zahlung mehr zu Recht zurück",
        body: "Auf einer NVIDIA H200 trainierten wir mit 32 synthetischen Fällen einen Adapter mit 4097 Parametern. Die BF16-Gewichte von Apertus blieben unverändert. Anschliessend testeten wir das Modell an 16 weiteren Fällen von vier verschiedenen Rechnungsstellern.",
        items: [
          { value: "10/16", label: "Korrekte Entscheide des Basismodells Apertus v1.5 8B" },
          { value: "11/16", label: "Korrekte Entscheide von Foster-One nach erneutem Laden des Adapters" },
          { value: "16/16", label: "Korrekte Entscheide je gehostetem Vergleichsmodell (Gemini 4 Carbon und Gemini Decision 1)" },
        ],
        note: "Auf der H200 stieg die Zahl korrekt erkannter Rückstellungen von 2/8 auf 3/8. Ein separater NF4-Adapter lernte auf einer T4 mit Veranstalterdaten. Auf reservierten Veranstalterdaten sank die Trefferquote von 18/32 auf 17/32, auf denselben synthetischen Fällen von 9/16 auf 8/16.",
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
        note: "Kaggle bewertet die Erfassung der gedruckten Felder und die Zahlungsentscheide gemeinsam. Die Zahlen in dieser Präsentation stammen aus internen Messungen.",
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
      demo: "Voir la démo d’une minute",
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
        short: "Données d’entraînement",
        title: "Séparer les fournisseurs avant d’augmenter les données",
        body: "Nous avons regroupé les 400 factures étiquetées de l’organisateur par fournisseur, puis réparti les groupes entre entraînement et validation. Pour les seuls exemples d’entraînement, nous avons créé une seconde mise en page des mêmes informations imprimées.",
        items: [
          { value: "322", label: "Factures d’origine pour l’entraînement" },
          { value: "78", label: "Factures d’origine pour la validation" },
          { value: "644", label: "Exemples d’entraînement après remise en page" },
        ],
        note: "Les 78 factures de validation sont restées intactes. Chaque groupe de fournisseurs identifié figurait dans un seul des deux jeux de données.",
      },
      {
        short: "Évaluation des décisions",
        title: "Foster-One a repéré un paiement de plus à suspendre",
        body: "Sur un GPU NVIDIA H200, nous avons entraîné un adaptateur de 4 097 paramètres sur 32 cas synthétiques, en gardant fixes les poids d’Apertus en BF16. Le test a porté sur 16 autres cas provenant de quatre émetteurs distincts.",
        items: [
          { value: "10/16", label: "Décisions correctes avec le modèle de base Apertus v1.5 8B" },
          { value: "11/16", label: "Décisions correctes avec Foster-One après rechargement de l’adaptateur" },
          { value: "16/16", label: "Décisions correctes pour chacun des modèles hébergés, Gemini 4 Carbon et Gemini Decision 1" },
        ],
        note: "Sur H200, les suspensions détectées sont passées de 2/8 à 3/8. Un autre adaptateur NF4, entraîné sur T4 avec les données de l’organisateur, est passé de 18/32 à 17/32 décisions correctes sur les dossiers de validation et de 9/16 à 8/16 sur les mêmes cas synthétiques.",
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
        note: "Le score Kaggle combine l’extraction des champs imprimés et les décisions de paiement. Les chiffres de cette présentation proviennent de nos évaluations internes.",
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
      demo: "Guarda la demo di un minuto",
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
        short: "Dati di addestramento",
        title: "Separare i fornitori prima di creare varianti delle fatture",
        body: "Abbiamo raggruppato per fornitore le 400 fatture etichettate dagli organizzatori, poi abbiamo diviso i gruppi tra addestramento e validazione. Solo per l’addestramento abbiamo creato una seconda versione con gli stessi dati stampati e un’impaginazione diversa.",
        items: [
          { value: "322", label: "Fatture originali per l’addestramento" },
          { value: "78", label: "Fatture originali per la validazione" },
          { value: "644", label: "Esempi di addestramento dopo la reimpaginazione" },
        ],
        note: "Le 78 fatture di validazione sono rimaste invariate. Ogni gruppo di fornitori identificato compariva in un solo insieme.",
      },
      {
        short: "Valutazione delle decisioni",
        title: "Foster-One ha individuato un pagamento in più da sospendere",
        body: "Su una GPU NVIDIA H200 abbiamo addestrato un adattatore da 4097 parametri su 32 casi sintetici, mantenendo fissi i pesi BF16 di Apertus. Per il test abbiamo usato altri 16 casi di quattro emittenti diversi.",
        items: [
          { value: "10/16", label: "Decisioni corrette di Apertus v1.5 8B nella versione di base" },
          { value: "11/16", label: "Decisioni corrette di Foster-One dopo aver ricaricato l’adattatore" },
          { value: "16/16", label: "Decisioni corrette per ciascun modello ospitato di confronto, Gemini 4 Carbon e Gemini Decision 1" },
        ],
        note: "Sulla H200 i pagamenti da sospendere individuati sono passati da 2/8 a 3/8. Un altro adattatore NF4, addestrato su T4 con i dati dell’organizzatore, è sceso da 18/32 a 17/32 decisioni corrette sui dati di validazione e da 9/16 a 8/16 sugli stessi casi sintetici.",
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
        note: "Kaggle valuta insieme l’estrazione dei dati stampati e le decisioni di pagamento. I risultati presentati qui provengono da misurazioni interne.",
      },
    ],
  },
};

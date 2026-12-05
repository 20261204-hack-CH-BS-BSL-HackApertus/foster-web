type PrivateTranscriptCopy = {
  optIn: string;
  consent: string;
  status: { live: string; final: string };
  empty: string;
  interrupted: string;
};

export const privateTranscriptCopy: Record<"en" | "es" | "de" | "fr" | "it", PrivateTranscriptCopy> = {
  en: {
    optIn: "Also transcribe this session in Foster’s private Azure service",
    consent: "Foster’s private speech service on Azure receives your microphone audio. Live words may change. Choose Finish to edit the draft. When you choose Send, Keera receives the text for your chat and its tools. Microphone audio stays out of that request.",
    status: { live: "Transcribing live…", final: "Draft ready to edit" },
    empty: "No words recognized. Your draft is unchanged.",
    interrupted: "Transcription was interrupted. Check the draft before sending.",
  },
  es: {
    optIn: "Transcribir también esta sesión en el servicio privado de Foster en Azure",
    consent: "El servicio de voz privado de Foster en Azure recibe el audio del micrófono. Las palabras pueden cambiar durante la transcripción. Pulsa Finalizar para editar el borrador. Al pulsar Enviar, Keera recibe el texto para el chat y sus herramientas. Esa solicitud no incluye el audio del micrófono.",
    status: { live: "Transcribiendo en directo…", final: "Borrador listo para editar" },
    empty: "No se ha reconocido ninguna palabra. El borrador se conserva tal cual.",
    interrupted: "La transcripción se ha interrumpido. Revisa el borrador antes de enviarlo.",
  },
  de: {
    optIn: "Diese Sitzung auch im privaten Azure-Dienst von Foster transkribieren",
    consent: "Dein Mikrofonton wird an Fosters privaten Sprachdienst auf Azure übertragen. Der Wortlaut kann sich während der Transkription ändern. Mit «Beenden» kannst du den Entwurf bearbeiten. Wenn du «Senden» wählst, erhält Keera den Text für den Chat und seine Werkzeuge. Diese Anfrage enthält keine Audiodaten vom Mikrofon.",
    status: { live: "Wird live transkribiert…", final: "Entwurf bereit zur Bearbeitung" },
    empty: "Keine Wörter erkannt. Dein Entwurf bleibt unverändert.",
    interrupted: "Die Transkription wurde unterbrochen. Prüfe den Entwurf vor dem Senden.",
  },
  fr: {
    optIn: "Transcrire aussi cette session dans le service Azure privé de Foster",
    consent: "Le service vocal privé de Foster sur Azure reçoit le son de votre micro. Les mots peuvent changer pendant la transcription. Choisissez « Terminer » pour modifier le brouillon. Si vous choisissez « Envoyer », Keera reçoit le texte pour la conversation et ses outils. Cette requête ne contient pas le son du micro.",
    status: { live: "Transcription en direct…", final: "Brouillon prêt à être modifié" },
    empty: "Aucun mot reconnu. Votre brouillon reste inchangé.",
    interrupted: "La transcription a été interrompue. Relisez le brouillon avant de l’envoyer.",
  },
  it: {
    optIn: "Trascrivi anche questa sessione nel servizio Azure privato di Foster",
    consent: "Il servizio vocale privato di Foster su Azure riceve l’audio del microfono. Le parole possono cambiare durante la trascrizione. Scegli Termina per modificare la bozza. Quando scegli Invia, Keera riceve il testo per la chat e i suoi strumenti. La richiesta non include l’audio del microfono.",
    status: { live: "Trascrizione in diretta…", final: "Bozza pronta da modificare" },
    empty: "Nessuna parola riconosciuta. La bozza resta invariata.",
    interrupted: "La trascrizione si è interrotta. Controlla la bozza prima di inviarla.",
  },
};

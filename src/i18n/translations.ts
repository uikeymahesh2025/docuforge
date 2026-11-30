import { SupportedLocale } from '../stores/useLocaleStore';

export interface UiTranslations {
  nav: {
    allTools: string;
    pdfEditor: string;
    merge: string;
    organize: string;
    compress: string;
    weddingStudio: string;
    searchPlaceholder: string;
    privateBadge: string;
    openEditor: string;
  };
  home: {
    badge: string;
    heroTitle1: string;
    heroTitleGold: string;
    heroSubtitle: string;
    dropTitle: string;
    dropSubtitle: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    quickActions: string;
    searchPlaceholder: string;
    categories: Record<string, string>;
  };
  compress: {
    title: string;
    subtitle: string;
    dropTitle: string;
    dropSubtitle: string;
    originalSize: string;
    changeFile: string;
    selectLevel: string;
    lowTitle: string;
    lowDesc: string;
    medTitle: string;
    medDesc: string;
    highTitle: string;
    highDesc: string;
    targetTitle: string;
    targetDesc: string;
    targetLabel: string;
    qualityNote: string;
    compressBtn: string;
  };
  footer: {
    topTools: string;
    convert: string;
    legalTrust: string;
    privacyPolicy: string;
    terms: string;
    refundPolicy: string;
    contactUs: string;
    aboutUs: string;
    tagline: string;
  };
  scanner: {
    title: string;
    subtitle: string;
    trustBadge: string;
    launchCamera: string;
    readyTitle: string;
    readyDesc: string;
    generatePdf: string;
    pageFormat: string;
    margin: string;
    dpiQuality: string;
    download: string;
    share: string;
  };
  tools: Record<string, { name: string; description: string }>;
}

export const TRANSLATIONS: Record<SupportedLocale, UiTranslations> = {
  en: {
    nav: {
      allTools: 'All Tools',
      pdfEditor: 'PDF Editor',
      merge: 'Merge',
      organize: 'Organize',
      compress: 'Compress',
      weddingStudio: 'Wedding Studio',
      searchPlaceholder: 'Search tools...',
      privateBadge: '100% Private',
      openEditor: 'Open PDF Editor',
    },
    home: {
      badge: 'Private Browser-First PDF Suite • 100% Client-Side',
      heroTitle1: 'Edit, sign, organize and convert PDFs',
      heroTitleGold: 'privately in your browser.',
      heroSubtitle:
        'All document processing runs 100% locally on your machine with zero server uploads, no logins, and zero file limits.',
      dropTitle: 'Drop a PDF to edit or manage',
      dropSubtitle: 'or click to browse from your device',
      step1Title: 'Choose a tool',
      step1Desc: 'Edit, Sign, Merge, Convert or Compress',
      step2Title: 'Process in browser',
      step2Desc: 'Zero file uploads • 100% private memory',
      step3Title: 'Save & Download',
      step3Desc: 'Instant download with custom name & options',
      quickActions: 'Quick Actions:',
      searchPlaceholder:
        'Search tools by name or intent (e.g. e-sign, compress under 200kb, extract tables)...',
      categories: {
        all: 'All Tools',
        'edit-sign': 'Edit & Sign',
        pages: 'Pages',
        convert: 'Convert',
        compress: 'Compress',
        secure: 'Secure',
        'more-tools': 'More Tools',
        hubs: 'Specialized Hubs',
      },
    },
    compress: {
      title: 'Compress PDF',
      subtitle: 'Reduce PDF file size to your exact KB or MB target without losing readability.',
      dropTitle: 'Drop your PDF here to compress',
      dropSubtitle: 'Supports single and multi-page documents',
      originalSize: 'Original Size',
      changeFile: 'Change File',
      selectLevel: 'Select Compression Mode',
      lowTitle: 'Lossless / High Quality',
      lowDesc: 'Optimizes PDF streams with zero visible quality loss.',
      medTitle: 'Balanced',
      medDesc: 'Best balance between file size and crisp text sharpness.',
      highTitle: 'Maximum',
      highDesc: 'Smallest file size for email & portal uploads.',
      targetTitle: 'Custom Target Size (KB / MB)',
      targetDesc: 'Slide to set your exact target file size with smart quality preservation.',
      targetLabel: 'Target Output Size',
      qualityNote:
        'Smart Quality Preservation: Uses lossless optimization first and picks the highest possible DPI/quality that fits your target size.',
      compressBtn: 'Compress PDF Now',
    },
    footer: {
      topTools: 'Top Tools',
      convert: 'Convert',
      legalTrust: 'Legal & Trust',
      privacyPolicy: 'Privacy Policy',
      terms: 'Terms & Conditions',
      refundPolicy: 'Refund Policy',
      contactUs: 'Contact Us',
      aboutUs: 'About Us',
      tagline: 'Fast, privacy-first browser PDF & document utilities by Uikey Labs.',
    },
    scanner: {
      title: 'Document Camera Scanner',
      subtitle:
        'Scan physical documents, notes, receipts, and IDs straight from your camera with auto-perspective edge detection.',
      trustBadge:
        '100% Private: Document scanning happens locally in your browser — no files are ever uploaded.',
      launchCamera: 'Launch Camera Scanner',
      readyTitle: 'Ready to Scan Documents?',
      readyDesc:
        'Opens the full-screen camera scanner with rear-camera priority and auto-perspective straightening.',
      generatePdf: 'Generate PDF from Scanned Pages',
      pageFormat: 'Page Format:',
      margin: 'Margin:',
      dpiQuality: 'DPI / Quality (KB Size):',
      download: 'Download',
      share: 'Share',
    },
    tools: {},
  },
  es: {
    nav: {
      allTools: 'Todas las herramientas',
      pdfEditor: 'Editor PDF',
      merge: 'Unir PDF',
      organize: 'Organizar',
      compress: 'Comprimir',
      weddingStudio: 'Estudio de Bodas',
      searchPlaceholder: 'Buscar herramientas...',
      privateBadge: '100% Privado',
      openEditor: 'Abrir Editor PDF',
    },
    home: {
      badge: 'Suite PDF Privada en el Navegador • 100% Local',
      heroTitle1: 'Edita, firma, organiza y convierte PDFs',
      heroTitleGold: 'de forma privada en tu navegador.',
      heroSubtitle:
        'Todo el procesamiento ocurre 100% localmente en tu dispositivo sin subir archivos, sin registros y sin límites.',
      dropTitle: 'Suelta un PDF para editar o gestionar',
      dropSubtitle: 'o haz clic para buscar en tu dispositivo',
      step1Title: 'Elige una herramienta',
      step1Desc: 'Editar, Firmar, Unir, Convertir o Comprimir',
      step2Title: 'Procesa en el navegador',
      step2Desc: 'Sin subidas • Memoria 100% privada',
      step3Title: 'Guardar y Descargar',
      step3Desc: 'Descarga instantánea o comparte por WhatsApp/Gmail',
      quickActions: 'Accesos rápidos:',
      searchPlaceholder:
        'Buscar herramientas (ej. firmar, comprimir a 200kb, escanear)...',
      categories: {
        all: 'Todas',
        'edit-sign': 'Editar y Firmar',
        pages: 'Páginas',
        convert: 'Convertir',
        compress: 'Comprimir',
        secure: 'Seguridad',
        'more-tools': 'Más Herramientas',
        hubs: 'Centros Especiales',
      },
    },
    compress: {
      title: 'Comprimir PDF',
      subtitle: 'Reduce el tamaño del PDF al tamaño exacto en KB o MB sin perder legibilidad.',
      dropTitle: 'Suelta tu PDF aquí para comprimir',
      dropSubtitle: 'Compatible con documentos de una o varias páginas',
      originalSize: 'Tamaño original',
      changeFile: 'Cambiar archivo',
      selectLevel: 'Modo de compresión',
      lowTitle: 'Sin pérdida / Alta calidad',
      lowDesc: 'Optimiza flujos PDF sin pérdida visual.',
      medTitle: 'Equilibrado',
      medDesc: 'Mejor equilibrio entre tamaño y nitidez.',
      highTitle: 'Máximo',
      highDesc: 'Tamaño mínimo ideal para correo y portales.',
      targetTitle: 'Tamaño exacto (KB / MB)',
      targetDesc: 'Desliza para elegir el tamaño exacto manteniendo la máxima calidad.',
      targetLabel: 'Tamaño objetivo',
      qualityNote:
        'Conservación inteligente: Usa compresión sin pérdida primero y elige la mejor calidad posible dentro de tu límite.',
      compressBtn: 'Comprimir PDF ahora',
    },
    footer: {
      topTools: 'Herramientas Populares',
      convert: 'Convertir',
      legalTrust: 'Legal y Confianza',
      privacyPolicy: 'Política de Privacidad',
      terms: 'Términos y Condiciones',
      refundPolicy: 'Política de Reembolso',
      contactUs: 'Contáctanos',
      aboutUs: 'Sobre Nosotros',
      tagline: 'Utilidades PDF rápidas y privadas en el navegador por Uikey Labs.',
    },
    scanner: {
      title: 'Escáner de Documentos con Cámara',
      subtitle:
        'Escanea documentos, notas, recibos e identificaciones desde tu cámara con detección automática de bordes.',
      trustBadge:
        '100% Privado: El escaneo ocurre localmente en tu navegador — nunca se suben archivos.',
      launchCamera: 'Abrir Escáner de Cámara',
      readyTitle: '¿Listo para escanear documentos?',
      readyDesc:
        'Abre el escáner en pantalla completa con cámara trasera y enderezado automático de perspectiva.',
      generatePdf: 'Generar PDF de páginas escaneadas',
      pageFormat: 'Formato de página:',
      margin: 'Margen:',
      dpiQuality: 'DPI / Calidad (Tamaño KB):',
      download: 'Descargar',
      share: 'Compartir',
    },
    tools: {
      'pdf-editor': {
        name: 'Editor PDF Profesional',
        description: 'Edita texto, dibuja, resalta, agrega firmas y sella archivos PDF localmente.',
      },
      'scan-to-pdf': {
        name: 'Escáner de Cámara a PDF',
        description: 'Escanea documentos físicos con detección automática de bordes y filtros.',
      },
      'image-to-pdf': {
        name: 'Imagen a PDF',
        description: 'Convierte fotos JPG, PNG y WebP en documentos PDF listos para imprimir.',
      },
      'merge-pdf': {
        name: 'Unir PDF',
        description: 'Combina múltiples archivos PDF en un solo documento ordenado al instante.',
      },
      'compress-pdf': {
        name: 'Comprimir PDF',
        description: 'Reduce el tamaño del archivo PDF manteniendo una alta calidad visual.',
      },
      'split-pdf': {
        name: 'Dividir PDF',
        description: 'Extrae páginas o separa un PDF grande en varios archivos.',
      },
    },
  },
  de: {
    nav: {
      allTools: 'Alle Werkzeuge',
      pdfEditor: 'PDF-Editor',
      merge: 'Zusammenfügen',
      organize: 'Organisieren',
      compress: 'Komprimieren',
      weddingStudio: 'Hochzeitsstudio',
      searchPlaceholder: 'Werkzeuge suchen...',
      privateBadge: '100% Privat',
      openEditor: 'PDF-Editor öffnen',
    },
    home: {
      badge: 'Private Browser-PDF-Suite • 100% Lokal',
      heroTitle1: 'PDFs bearbeiten, signieren und umwandeln',
      heroTitleGold: 'privat direkt im Browser.',
      heroSubtitle:
        'Alle Verarbeitungsschritte laufen 100% lokal auf Ihrem Gerät — ohne Server-Upload, ohne Login und ohne Limits.',
      dropTitle: 'PDF hier ablegen zum Bearbeiten',
      dropSubtitle: 'oder klicken zum Auswählen vom Gerät',
      step1Title: 'Werkzeug wählen',
      step1Desc: 'Bearbeiten, Signieren, Verbinden oder Komprimieren',
      step2Title: 'Lokal verarbeiten',
      step2Desc: 'Keine Uploads • 100% privater Speicher',
      step3Title: 'Speichern & Teilen',
      step3Desc: 'Sofort herunterladen oder über WhatsApp/Gmail teilen',
      quickActions: 'Schnellzugriff:',
      searchPlaceholder:
        'Werkzeuge suchen (z. B. signieren, unter 200 KB komprimieren)...',
      categories: {
        all: 'Alle Tools',
        'edit-sign': 'Bearbeiten & Signieren',
        pages: 'Seiten',
        convert: 'Konvertieren',
        compress: 'Komprimieren',
        secure: 'Sicherheit',
        'more-tools': 'Weitere Tools',
        hubs: 'Spezial-Hubs',
      },
    },
    compress: {
      title: 'PDF komprimieren',
      subtitle: 'Reduzieren Sie die PDF-Größe exakt auf Ihr KB- oder MB-Ziel bei klarer Lesbarkeit.',
      dropTitle: 'PDF hier ablegen zum Komprimieren',
      dropSubtitle: 'Unterstützt ein- und mehrseitige Dokumente',
      originalSize: 'Originalgröße',
      changeFile: 'Datei wechseln',
      selectLevel: 'Komprimierungsmodus wählen',
      lowTitle: 'Verlustfrei / Hohe Qualität',
      lowDesc: 'Optimiert PDF-Daten ohne sichtbaren Qualitätsverlust.',
      medTitle: 'Ausgewogen',
      medDesc: 'Bestes Gleichgewicht aus Größe und Textschärfe.',
      highTitle: 'Maximal',
      highDesc: 'Kleinste Dateigröße für E-Mail und Portale.',
      targetTitle: 'Wunschgröße (KB / MB)',
      targetDesc: 'Schieberegler für Ihre exakte Zielgröße mit intelligenter Qualitätserhaltung.',
      targetLabel: 'Zielgröße',
      qualityNote:
        'Intelligente Qualitätserhaltung: Nutzt zuerst verlustfreie Optimierung und wählt dann die maximal mögliche Qualität für Ihre Zielgröße.',
      compressBtn: 'PDF jetzt komprimieren',
    },
    footer: {
      topTools: 'Top-Werkzeuge',
      convert: 'Konvertieren',
      legalTrust: 'Rechtliches & Vertrauen',
      privacyPolicy: 'Datenschutzrichtlinie',
      terms: 'AGB & Bedingungen',
      refundPolicy: 'Rückerstattungsrichtlinie',
      contactUs: 'Kontakt',
      aboutUs: 'Über uns',
      tagline: 'Schnelle, datenschutzfreundliche Browser-PDF-Tools von Uikey Labs.',
    },
    scanner: {
      title: 'Dokumenten-Kamerascanner',
      subtitle:
        'Scannen Sie Dokumente, Notizen, Belege und Ausweise direkt mit Ihrer Kamera inklusive automatischer Kantenerkennung.',
      trustBadge:
        '100% Privat: Das Scannen erfolgt lokal in Ihrem Browser — es werden niemals Dateien hochgeladen.',
      launchCamera: 'Kamerascanner starten',
      readyTitle: 'Bereit zum Scannen?',
      readyDesc:
        'Öffnet den Vollbild-Kamerascanner mit Rückkamera-Priorität und automatischer Perspektivkorrektur.',
      generatePdf: 'PDF aus gescannten Seiten erstellen',
      pageFormat: 'Seitenformat:',
      margin: 'Rand:',
      dpiQuality: 'DPI / Qualität (KB-Größe):',
      download: 'Herunterladen',
      share: 'Teilen',
    },
    tools: {
      'pdf-editor': {
        name: 'Professioneller PDF-Editor',
        description: 'Texte bearbeiten, zeichnen, markieren und PDFs direkt im Browser signieren.',
      },
      'scan-to-pdf': {
        name: 'Dokumenten-Kamerascanner',
        description: 'Physische Papiere mit automatischer Kantenerkennung und Filtern scannen.',
      },
      'image-to-pdf': {
        name: 'Bild zu PDF',
        description: 'JPG-, PNG- und WebP-Fotos in druckfertige PDF-Dokumente umwandeln.',
      },
      'merge-pdf': {
        name: 'PDF zusammenfügen',
        description: 'Mehrere PDF-Dateien sofort zu einem einzigen Dokument verbinden.',
      },
      'compress-pdf': {
        name: 'PDF komprimieren',
        description: 'PDF-Dateigröße bei hoher Lesbarkeit und Druckqualität reduzieren.',
      },
      'split-pdf': {
        name: 'PDF teilen',
        description: 'Seiten extrahieren oder große PDFs in einzelne Dateien aufteilen.',
      },
    },
  },
  fr: {
    nav: {
      allTools: 'Tous les outils',
      pdfEditor: 'Éditeur PDF',
      merge: 'Fusionner',
      organize: 'Organiser',
      compress: 'Compresser',
      weddingStudio: 'Studio Mariage',
      searchPlaceholder: 'Rechercher des outils...',
      privateBadge: '100% Privé',
      openEditor: 'Ouvrir l’Éditeur PDF',
    },
    home: {
      badge: 'Suite PDF Privée dans le Navigateur • 100% Locale',
      heroTitle1: 'Modifiez, signez et convertissez vos PDF',
      heroTitleGold: 'en toute confidentialité.',
      heroSubtitle:
        'Tout le traitement s’exécute 100% localement sur votre appareil sans envoi serveur, sans compte et sans limite.',
      dropTitle: 'Déposez un PDF pour l’éditer',
      dropSubtitle: 'ou cliquez pour parcourir votre appareil',
      step1Title: 'Choisissez un outil',
      step1Desc: 'Éditer, Signer, Fusionner ou Compresser',
      step2Title: 'Traitement local',
      step2Desc: 'Zéro envoi • Mémoire 100% privée',
      step3Title: 'Enregistrer et Partager',
      step3Desc: 'Téléchargement instantané ou partage WhatsApp/Gmail',
      quickActions: 'Actions rapides :',
      searchPlaceholder:
        'Rechercher un outil (ex. signer, compresser sous 200 Ko)...',
      categories: {
        all: 'Tous',
        'edit-sign': 'Éditer & Signer',
        pages: 'Pages',
        convert: 'Convertir',
        compress: 'Compresser',
        secure: 'Sécurité',
        'more-tools': 'Plus d’outils',
        hubs: 'Studios Spéciaux',
      },
    },
    compress: {
      title: 'Compresser PDF',
      subtitle: 'Ajustez la taille exacte du PDF en Ko ou Mo tout en préservant la netteté.',
      dropTitle: 'Déposez votre PDF ici pour le compresser',
      dropSubtitle: 'Prend en charge les documents simples et multipages',
      originalSize: 'Taille originale',
      changeFile: 'Changer de fichier',
      selectLevel: 'Mode de compression',
      lowTitle: 'Sans perte / Haute qualité',
      lowDesc: 'Optimise les flux PDF sans perte visuelle.',
      medTitle: 'Équilibré',
      medDesc: 'Meilleur équilibre entre taille et netteté.',
      highTitle: 'Maximum',
      highDesc: 'Taille minimale idéale pour e-mails et portails.',
      targetTitle: 'Taille cible (Ko / Mo)',
      targetDesc: 'Réglez la taille exacte souhaitée avec préservation intelligente.',
      targetLabel: 'Taille cible',
      qualityNote:
        'Préservation intelligente : utilise d’abord l’optimisation sans perte puis la meilleure qualité compatible.',
      compressBtn: 'Compresser le PDF',
    },
    footer: {
      topTools: 'Outils populaires',
      convert: 'Convertir',
      legalTrust: 'Mentions légales',
      privacyPolicy: 'Politique de confidentialité',
      terms: 'Conditions d’utilisation',
      refundPolicy: 'Politique de remboursement',
      contactUs: 'Contactez-nous',
      aboutUs: 'À propos',
      tagline: 'Utilitaires PDF rapides et privés dans votre navigateur par Uikey Labs.',
    },
    scanner: {
      title: 'Scanner de Documents Caméra',
      subtitle:
        'Numérisez vos documents, notes, reçus et pièces d’identité avec détection automatique des bords.',
      trustBadge:
        '100% Privé : La numérisation s’effectue localement dans votre navigateur — aucun fichier envoyé.',
      launchCamera: 'Lancer le scanner caméra',
      readyTitle: 'Prêt à numériser des documents ?',
      readyDesc:
        'Ouvre le scanner plein écran avec caméra arrière et redressement automatique de perspective.',
      generatePdf: 'Générer le PDF des pages numérisées',
      pageFormat: 'Format de page :',
      margin: 'Marge :',
      dpiQuality: 'DPI / Qualité (Taille Ko) :',
      download: 'Télécharger',
      share: 'Partager',
    },
    tools: {
      'pdf-editor': {
        name: 'Éditeur PDF Professionnel',
        description: 'Modifiez du texte, dessinez, surlignez et signez vos PDF localement.',
      },
      'scan-to-pdf': {
        name: 'Scanner Caméra vers PDF',
        description: 'Numérisez des documents papier avec recadrage automatique et filtres.',
      },
      'image-to-pdf': {
        name: 'Image vers PDF',
        description: 'Convertissez vos photos JPG, PNG et WebP en PDF prêts à imprimer.',
      },
      'merge-pdf': {
        name: 'Fusionner PDF',
        description: 'Combinez plusieurs fichiers PDF en un seul document instantanément.',
      },
      'compress-pdf': {
        name: 'Compresser PDF',
        description: 'Réduisez la taille de vos fichiers PDF tout en conservant une excellente qualité.',
      },
      'split-pdf': {
        name: 'Diviser PDF',
        description: 'Extrayez des pages ou séparez un PDF en plusieurs fichiers.',
      },
    },
  },
  hi: {
    nav: {
      allTools: 'सभी टूल्स',
      pdfEditor: 'PDF एडिटर',
      merge: 'मर्ज करें',
      organize: 'व्यवस्थित करें',
      compress: 'कंप्रेस करें',
      weddingStudio: 'वेडिंग स्टूडियो',
      searchPlaceholder: 'टूल खोजें...',
      privateBadge: '100% प्राइवेट',
      openEditor: 'PDF एडिटर खोलें',
    },
    home: {
      badge: 'प्राइवेट ब्राउज़र PDF सूट • 100% लोकल प्रोसेसिंग',
      heroTitle1: 'PDF एडिट, साइन, मर्ज और कन्वर्ट करें',
      heroTitleGold: 'पूरी तरह प्राइवेट और सीधे ब्राउज़र में।',
      heroSubtitle:
        'सारा काम आपके अपने डिवाइस पर 100% लोकल होता है — कोई सर्वर अपलोड नहीं, कोई लॉगिन नहीं, कोई फ़ाइल लिमिट नहीं।',
      dropTitle: 'एडिट करने के लिए PDF यहाँ ड्रॉप करें',
      dropSubtitle: 'या अपने डिवाइस से फ़ाइल चुनने के लिए क्लिक करें',
      step1Title: 'टूल चुनें',
      step1Desc: 'एडिट, साइन, मर्ज, कन्वर्ट या कंप्रेस करें',
      step2Title: 'ब्राउज़र में प्रोसेस',
      step2Desc: 'जीरो अपलोड • 100% प्राइवेट मेमोरी',
      step3Title: 'सेव और शेयर करें',
      step3Desc: 'तुरंत डाउनलोड करें या WhatsApp/Gmail पर भेजें',
      quickActions: 'त्वरित टूल्स:',
      searchPlaceholder:
        'नाम या काम से टूल खोजें (जैसे: साइन, 200kb कंप्रेस, कैमरा स्कैन)...',
      categories: {
        all: 'सभी टूल्स',
        'edit-sign': 'एडिट और साइन',
        pages: 'पेज टूल्स',
        convert: 'कन्वर्ट',
        compress: 'कंप्रेस',
        secure: 'सुरक्षा',
        'more-tools': 'अन्य टूल्स',
        hubs: 'विशेष हब',
      },
    },
    compress: {
      title: 'PDF कंप्रेस करें',
      subtitle: 'बिना क्वालिटी खराब किए PDF का साइज़ अपनी मनचाही KB या MB लिमिट में सेट करें।',
      dropTitle: 'कंप्रेस करने के लिए PDF यहाँ ड्रॉप करें',
      dropSubtitle: 'सिंगल और मल्टी-पेज PDF दोनों सपोर्टेड हैं',
      originalSize: 'असली साइज़',
      changeFile: 'फ़ाइल बदलें',
      selectLevel: 'कम्प्रेशन मोड चुनें',
      lowTitle: 'लॉसलेस / हाई क्वालिटी',
      lowDesc: 'बिना किसी क्वालिटी नुकसान के PDF स्ट्रीम ऑप्टिमाइज़ करता है।',
      medTitle: 'बैलेंस्ड (सिफारिश)',
      medDesc: 'कम साइज़ और साफ़ टेक्स्ट क्वालिटी का बेहतरीन संतुलन।',
      highTitle: 'मैक्सिमम',
      highDesc: 'ईमेल और सरकारी पोर्टल अपलोड के लिए सबसे छोटा साइज़।',
      targetTitle: 'कस्टम टारगेट साइज़ (KB / MB)',
      targetDesc: 'स्लाइडर से अपना मनचाहा KB या MB साइज़ चुनें।',
      targetLabel: 'मनचाहा आउटपुट साइज़',
      qualityNote:
        'स्मार्ट क्वालिटी सुरक्षा: पहले लॉसलेस कम्प्रेशन आज़माता है और आपके टारगेट साइज़ के अंदर सबसे बेहतरीन DPI/क्वालिटी चुनता है।',
      compressBtn: 'अभी PDF कंप्रेस करें',
    },
    footer: {
      topTools: 'मुख्य टूल्स',
      convert: 'कन्वर्ट करें',
      legalTrust: 'नियम एवं गोपनीयता',
      privacyPolicy: 'गोपनीयता नीति (Privacy Policy)',
      terms: 'नियम और शर्तें (Terms)',
      refundPolicy: 'रिफंड नीति',
      contactUs: 'संपर्क करें (Contact Us)',
      aboutUs: 'हमारे बारे में (About Us)',
      tagline: 'Uikey Labs द्वारा तेज़ और 100% प्राइवेट ब्राउज़र PDF टूल्स।',
    },
    scanner: {
      title: 'डॉक्यूमेंट कैमरा स्कैनर',
      subtitle:
        'अपने मोबाइल या वेबकैम से कागज़ी दस्तावेज़, नोट्स और ID कार्ड सीधे स्कैन करें — ऑटो एज डिटेक्शन के साथ।',
      trustBadge:
        '100% प्राइवेट: डॉक्यूमेंट स्कैनिंग आपके ब्राउज़र में लोकल होती है — कोई भी फ़ाइल सर्वर पर अपलोड नहीं होती।',
      launchCamera: 'कैमरा स्कैनर शुरू करें',
      readyTitle: 'डॉक्यूमेंट स्कैन करने के लिए तैयार?',
      readyDesc:
        'फुल-स्क्रीन कैमरा स्कैनर खोलता है जिसमें रियर कैमरा और ऑटो-पर्सपेक्टिव क्रॉप सपोर्ट है।',
      generatePdf: 'स्कैन किए गए पेजों से PDF बनाएं',
      pageFormat: 'पेज फ़ॉर्मैट:',
      margin: 'मार्जिन:',
      dpiQuality: 'DPI / क्वालिटी (KB साइज़):',
      download: 'डाउनलोड करें',
      share: 'शेयर करें',
    },
    tools: {
      'pdf-editor': {
        name: 'प्रोफेशनल PDF एडिटर',
        description: 'टेक्स्ट एडिट करें, ड्रॉ करें, हाईलाइट करें और PDF पर डिजिटल हस्ताक्षर जोड़ें।',
      },
      'scan-to-pdf': {
        name: 'कैमरा स्कैनर (Scan to PDF)',
        description: 'फ़ोन कैमरे से दस्तावेज़ स्कैन करें, किनारे ऑटो-क्रॉप करें और साफ़ PDF बनाएं।',
      },
      'image-to-pdf': {
        name: 'इमेज से PDF (Image to PDF)',
        description: 'JPG, PNG और WebP फ़ोटो को प्रिंट-रेडी PDF में बदलें।',
      },
      'merge-pdf': {
        name: 'PDF जोड़ें (Merge PDF)',
        description: 'एक से अधिक PDF फ़ाइलों को एक ही PDF दस्तावेज़ में जोड़ें।',
      },
      'compress-pdf': {
        name: 'PDF कंप्रेस करें',
        description: 'क्वालिटी बनाए रखते हुए PDF फ़ाइल का KB/MB साइज़ कम करें।',
      },
      'split-pdf': {
        name: 'PDF अलग करें (Split PDF)',
        description: 'PDF के पेज अलग करें या चुनिंदा पेज निकालें।',
      },
    },
  },
};

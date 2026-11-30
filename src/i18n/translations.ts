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
    },
  },
};

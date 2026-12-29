// Privacy Policy and Terms of Use text, in English and Spanish.
// Written to match what this site actually does (Supabase, Stripe, Resend,
// Google Sheets sync, Google Analytics, YouTube/Vimeo embeds, no ad trackers).
// Review with counsel before relying on it, and update LEGAL_UPDATED
// whenever the text changes.

export const LEGAL_UPDATED = { en: "December 2026", es: "diciembre de 2026" } as const;

export type LegalSection = { heading: string; paragraphs: string[] };
type Locale = "en" | "es";

export function privacySections(locale: Locale, email: string): LegalSection[] {
  if (locale === "es") {
    return [
      {
        heading: "Quiénes somos",
        paragraphs: [
          "Hope for the Nations es una organización sin fines de lucro 501(c)(3) de Estados Unidos. Esta política explica qué información recopilamos en este sitio web, cómo la usamos y qué opciones tienes.",
        ],
      },
      {
        heading: "Información que recopilamos",
        paragraphs: [
          "Formularios de contacto, voluntariado y alianzas: tu nombre, correo electrónico y el mensaje que nos envías.",
          "Boletín: tu correo electrónico, si decides suscribirte.",
          "Donaciones: tu nombre, correo electrónico, el monto, el tipo de donación y el programa que elijas. Los pagos los procesa Stripe; nunca vemos ni guardamos los datos de tu tarjeta.",
          "Datos técnicos: como cualquier sitio web, nuestro proveedor de hosting registra datos básicos como la dirección IP y el navegador, para mantener el sitio seguro y evitar abusos.",
          "Estadísticas de uso: con Google Analytics medimos las páginas visitadas, el sitio o la campaña desde donde llegaste, el tipo de dispositivo, tu ubicación aproximada y si completaste una donación o un formulario, incluido el monto y el programa. No enviamos a Google Analytics tu nombre, correo electrónico ni datos de pago.",
        ],
      },
      {
        heading: "Cómo usamos tu información",
        paragraphs: [
          "Para responder a tus mensajes, enviarte recibos de donación, enviarte el boletín si te suscribiste, llevar nuestros registros contables y cumplir con nuestras obligaciones legales como organización sin fines de lucro.",
          "No vendemos, alquilamos ni intercambiamos tu información personal.",
        ],
      },
      {
        heading: "Servicios que usamos",
        paragraphs: [
          "Compartimos solo lo necesario con proveedores que nos ayudan a operar el sitio: Supabase (base de datos), Stripe (pagos), Resend (correos electrónicos), Google (una hoja de cálculo interna con donaciones y mensajes, y Google Analytics para las estadísticas del sitio) y Netlify (hosting). Cada uno trata tus datos según su propia política de privacidad.",
          "Los videos de YouTube o Vimeo solo se cargan cuando presionas reproducir; a partir de ese momento se aplican las políticas de esos servicios.",
        ],
      },
      {
        heading: "Cookies",
        paragraphs: [
          "Este sitio no usa cookies de publicidad. Usamos las cookies necesarias para que funcione, por ejemplo para mantener la sesión del personal en el panel de administración, y cookies de Google Analytics para entender cómo se usa el sitio. Las cookies de Google Analytics no se usan para visitantes del Espacio Económico Europeo, el Reino Unido ni Suiza.",
          "Puedes evitar Google Analytics bloqueando las cookies en tu navegador o con el complemento de inhabilitación de Google: https://tools.google.com/dlpage/gaoptout",
        ],
      },
      {
        heading: "Cuánto tiempo guardamos tus datos",
        paragraphs: [
          "Guardamos los registros de donaciones el tiempo que exige la ley fiscal. Los mensajes y suscripciones los guardamos mientras sean útiles para responderte o hasta que nos pidas eliminarlos.",
        ],
      },
      {
        heading: "Tus opciones",
        paragraphs: [
          `Puedes pedirnos ver, corregir o eliminar tu información, o darte de baja del boletín en cualquier momento, escribiendo a ${email}.`,
        ],
      },
      {
        heading: "Menores de edad",
        paragraphs: ["Este sitio no está dirigido a menores de 13 años y no recopilamos a sabiendas información de ellos."],
      },
      {
        heading: "Cambios a esta política",
        paragraphs: ["Si cambiamos esta política, publicaremos la nueva versión en esta página con una nueva fecha de actualización."],
      },
      { heading: "Contacto", paragraphs: [`¿Preguntas sobre tu privacidad? Escríbenos a ${email}.`] },
    ];
  }
  return [
    {
      heading: "Who we are",
      paragraphs: [
        "Hope for the Nations is a U.S. 501(c)(3) nonprofit organization. This policy explains what information we collect on this website, how we use it, and the choices you have.",
      ],
    },
    {
      heading: "Information we collect",
      paragraphs: [
        "Contact, volunteer and partnership forms: your name, email address and the message you send us.",
        "Newsletter: your email address, if you choose to subscribe.",
        "Donations: your name, email address, the amount, the type of gift and the program you choose. Payments are processed by Stripe; we never see or store your card details.",
        "Technical data: like any website, our hosting provider logs basic data such as IP address and browser type, to keep the site secure and prevent abuse.",
        "Usage statistics: with Google Analytics we measure the pages visited, the site or campaign you came from, your type of device, your approximate location, and whether you completed a donation or a form, including the amount and program. We do not send Google Analytics your name, email address or payment details.",
      ],
    },
    {
      heading: "How we use your information",
      paragraphs: [
        "To answer your messages, send donation receipts, send our newsletter if you subscribed, keep our financial records, and meet our legal obligations as a nonprofit.",
        "We do not sell, rent or trade your personal information.",
      ],
    },
    {
      heading: "Services we use",
      paragraphs: [
        "We share only what is needed with providers that help us run the site: Supabase (database), Stripe (payments), Resend (email), Google (an internal spreadsheet of donations and messages, and Google Analytics for site statistics) and Netlify (hosting). Each handles your data under its own privacy policy.",
        "YouTube or Vimeo videos load only when you press play; from then on, those services' policies apply.",
      ],
    },
    {
      heading: "Cookies",
      paragraphs: [
        "This site does not use advertising cookies. We use the cookies the site needs to work, such as keeping staff signed in to the admin panel, and Google Analytics cookies to understand how the site is used. Google Analytics cookies are not used for visitors in the European Economic Area, the United Kingdom or Switzerland.",
        "You can avoid Google Analytics by blocking cookies in your browser or with Google's opt-out add-on: https://tools.google.com/dlpage/gaoptout",
      ],
    },
    {
      heading: "How long we keep data",
      paragraphs: [
        "We keep donation records for as long as tax law requires. We keep messages and subscriptions while they are useful for responding to you, or until you ask us to delete them.",
      ],
    },
    {
      heading: "Your choices",
      paragraphs: [
        `You can ask us to see, correct or delete your information, or unsubscribe from the newsletter at any time, by writing to ${email}.`,
      ],
    },
    {
      heading: "Children",
      paragraphs: ["This site is not directed at children under 13, and we do not knowingly collect their information."],
    },
    {
      heading: "Changes to this policy",
      paragraphs: ["If we change this policy, we will post the new version on this page with a new “last updated” date."],
    },
    { heading: "Contact", paragraphs: [`Questions about your privacy? Write to us at ${email}.`] },
  ];
}

export function termsSections(locale: Locale, email: string): LegalSection[] {
  if (locale === "es") {
    return [
      {
        heading: "Aceptación",
        paragraphs: ["Al usar este sitio web aceptas estos términos. Si no estás de acuerdo, por favor no uses el sitio."],
      },
      {
        heading: "Donaciones",
        paragraphs: [
          "Las donaciones son voluntarias y, por lo general, no son reembolsables. Si cometiste un error al donar, escríbenos a la brevedad y haremos lo posible por ayudarte.",
          "Hope for the Nations es una organización 501(c)(3); las donaciones pueden ser deducibles de impuestos en Estados Unidos según lo permita la ley. Te enviaremos un recibo por correo electrónico.",
          "Cuando eliges un programa, destinamos tu donación a ese programa. Si un programa recibe más fondos de los que necesita o deja de existir, podemos usar la donación donde más se necesite, de acuerdo con nuestra misión.",
          "Las donaciones mensuales continúan hasta que las canceles. Para cancelarlas, escríbenos a la dirección de abajo.",
        ],
      },
      {
        heading: "Contenido del sitio",
        paragraphs: [
          "Los textos, fotos, videos y logotipos de este sitio pertenecen a Hope for the Nations o se usan con permiso. Puedes compartir enlaces a nuestras páginas, pero no puedes copiar ni reutilizar el contenido con fines comerciales sin nuestro permiso por escrito.",
          "Por respeto a las personas que servimos, por favor no descargues ni vuelvas a publicar las fotos de niños y familias.",
        ],
      },
      {
        heading: "Uso aceptable",
        paragraphs: [
          "No uses el sitio ni sus formularios para enviar spam, contenido ofensivo o ilegal, ni para intentar acceder a áreas que no son públicas.",
        ],
      },
      {
        heading: "Enlaces a otros sitios",
        paragraphs: ["Este sitio enlaza a servicios de terceros (como Stripe, redes sociales y socios). No somos responsables de su contenido ni de sus prácticas."],
      },
      {
        heading: "Sin garantías",
        paragraphs: [
          "Hacemos todo lo posible para que la información sea correcta y esté actualizada, pero el sitio se ofrece «tal cual», sin garantías de ningún tipo. En la medida que lo permita la ley, Hope for the Nations no se hace responsable de daños derivados del uso del sitio.",
        ],
      },
      {
        heading: "Cambios",
        paragraphs: ["Podemos actualizar estos términos. La versión vigente siempre estará en esta página."],
      },
      { heading: "Contacto", paragraphs: [`¿Preguntas sobre estos términos? Escríbenos a ${email}.`] },
    ];
  }
  return [
    {
      heading: "Acceptance",
      paragraphs: ["By using this website you agree to these terms. If you do not agree, please do not use the site."],
    },
    {
      heading: "Donations",
      paragraphs: [
        "Donations are voluntary and generally non-refundable. If you made a mistake when giving, write to us promptly and we will do our best to help.",
        "Hope for the Nations is a 501(c)(3) organization; gifts may be tax-deductible in the United States as allowed by law. We will email you a receipt.",
        "When you choose a program, we direct your gift to it. If a program is fully funded or ends, we may use the gift where it is needed most, in line with our mission.",
        "Monthly gifts continue until you cancel them. To cancel, write to us at the address below.",
      ],
    },
    {
      heading: "Site content",
      paragraphs: [
        "The text, photos, videos and logos on this site belong to Hope for the Nations or are used with permission. You may share links to our pages, but you may not copy or reuse the content commercially without our written permission.",
        "Out of respect for the people we serve, please do not download or republish photos of children and families.",
      ],
    },
    {
      heading: "Acceptable use",
      paragraphs: ["Do not use the site or its forms to send spam, offensive or unlawful content, or to try to access areas that are not public."],
    },
    {
      heading: "Links to other sites",
      paragraphs: ["This site links to third-party services (such as Stripe, social networks and partners). We are not responsible for their content or practices."],
    },
    {
      heading: "No warranties",
      paragraphs: [
        "We work to keep information accurate and up to date, but the site is provided “as is”, without warranties of any kind. To the extent allowed by law, Hope for the Nations is not liable for damages arising from use of the site.",
      ],
    },
    {
      heading: "Changes",
      paragraphs: ["We may update these terms. The current version will always be on this page."],
    },
    { heading: "Contact", paragraphs: [`Questions about these terms? Write to us at ${email}.`] },
  ];
}

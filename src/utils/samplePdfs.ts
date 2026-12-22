import { PDFDocument, StandardFonts } from 'pdf-lib';
import type { AppLanguage, UserProfile } from '../types/pdf';
import { toWinAnsiSafe } from './pdfMath';
import { hasCjkText, loadUnicodeFonts, wrapTextForWidth } from './pdfFonts';

export interface TemplateDocDescriptor {
  id: string;
  fileName: string;
  title: string;
  subtitle: string;
  pageCount: number;
}

export const TEMPLATE_DOC_LIST: TemplateDocDescriptor[] = [
  {
    id: 'report-template',
    fileName: 'Report_Template.pdf',
    title: 'General Report Template',
    subtitle: '2 pages · Summary, table fields, and approval block',
    pageCount: 2,
  },
  {
    id: 'service-contract',
    fileName: 'Service_Contract_Template.pdf',
    title: 'Service Contract Template',
    subtitle: '2 pages · Parties, clauses, and signature block',
    pageCount: 2,
  },
  {
    id: 'application-form',
    fileName: 'Application_Form_Template.pdf',
    title: 'Application & Approval Form',
    subtitle: '1 page · Ready for Fill & Sign / AcroForm',
    pageCount: 1,
  },
];

interface TemplateStrings {
  locale: string;
  pageLabel: string;
  notSpecified: string;
  nameLabel: string;
  dateLabel: string;
  // Report
  repHeader: string;
  repTitle: string;
  repKicker: string;
  repLine1: string;
  repLine2: string;
  repIntro: string;
  repMetrics: [string, string, string];
  repMetricHint: string;
  repSec1: string;
  repPreparedBy: string;
  repHeader2: string;
  repSec2: string;
  repCols: [string, string, string, string];
  repApproval: string;
  repSignHint: string;
  // Contract
  conHeader: string;
  conTitle: string;
  conLine1: string;
  conLine2: string;
  conMeta: string;
  conParty1: string;
  conParty2: string;
  conClauses1: Array<[string, string]>;
  conHeader2: string;
  conClauses2: Array<[string, string]>;
  conApproval: string;
  conSign1: string;
  conSign2: string;
  // Form
  frmHeader: string;
  frmTitle: string;
  frmIntro: string;
  frmFields: [string, string, string];
  frmTypeLabel: string;
  frmTypes: [string, string, string, string];
  frmDeclTitle: string;
  frmDeclBody: string;
  frmSign1: string;
  frmSign2: string;
}

const TEMPLATE_STRINGS: Record<AppLanguage, TemplateStrings> = {
  tr: {
    locale: 'tr-TR',
    pageLabel: 'Sayfa',
    notSpecified: 'Belirtilmedi',
    nameLabel: 'Ad Soyad',
    dateLabel: 'Tarih',
    repHeader: 'RAPOR ŞABLONU',
    repTitle: 'Genel Rapor Şablonu',
    repKicker: 'BELGE BAŞLIĞI',
    repLine1: 'Proje veya Dönem',
    repLine2: 'Raporu',
    repIntro: 'Bu şablonu Düzenle → Metin aracıyla kendi başlık, özet ve verilerinize göre doldurabilirsiniz.',
    repMetrics: ['GÖSTERGE 1', 'GÖSTERGE 2', 'GÖSTERGE 3'],
    repMetricHint: 'Değer eklemek için tıklayın',
    repSec1: '1. Özet ve Amaç',
    repPreparedBy: 'Hazırlayan',
    repHeader2: 'DETAY TABLOSU',
    repSec2: '2. Bulgular ve Notlar',
    repCols: ['Başlık / Kalem', 'Durum', 'Tarih', 'Not'],
    repApproval: 'Onay ve İmza',
    repSignHint: 'İmzalamak için Doldur ve İmzala panelini kullanın.',
    conHeader: 'HİZMET SÖZLEŞMESİ ŞABLONU',
    conTitle: 'Hizmet Sözleşmesi Şablonu',
    conLine1: 'Hizmet ve Danışmanlık',
    conLine2: 'Sözleşmesi',
    conMeta: 'Süre: __________ · Yetkili Yer: __________',
    conParty1: 'TARAF 1 — HİZMET ALAN',
    conParty2: 'TARAF 2 — HİZMET VEREN',
    conClauses1: [
      ['Madde 1 — Sözleşmenin Konusu', 'İşbu sözleşme, taraflar arasında kararlaştırılan hizmetin kapsamını, teslim takvimini ve karşılıklı yükümlülükleri düzenler.'],
      ['Madde 2 — Hizmet Kapsamı ve Süresi', 'Hizmet kapsamı ve teslim aşamaları tarafların mutabakatıyla belirlenir. Özel şartlar için Metin aracıyla bu alana ekleme yapabilirsiniz.'],
      ['Madde 3 — Ücret ve Ödeme Koşulları', 'Toplam bedel: ______________________   Ödeme planı ve vade tarihi: ______________________'],
      ['Madde 4 — Gizlilik ve Veri Koruma', 'Taraflar, işbu sözleşme kapsamında paylaşılan tüm kişisel ve ticari verileri yürürlükteki mevzuat uyarınca gizli tutmakla yükümlüdür.'],
    ],
    conHeader2: 'İMZA BLOĞU',
    conClauses2: [
      ['Madde 5 — Fikri Mülkiyet Hakları', 'Sözleşme kapsamında üretilen çıktıların kullanım ve devir koşulları tarafların yazılı onayı ile belirlenir.'],
      ['Madde 6 — Fesih Koşulları', 'Taraflardan herhangi biri, yazılı bildirim süresine uyarak sözleşmeyi feshedebilir. İhbar süresi: ________ gün.'],
      ['Madde 7 — Uyuşmazlıkların Çözümü', 'İşbu sözleşmeden doğabilecek uyuşmazlıklarda yetkili mahkeme ve icra daireleri: __________________________.'],
    ],
    conApproval: 'Onay ve İmzalar',
    conSign1: 'HİZMET ALAN İMZASI',
    conSign2: 'HİZMET VEREN İMZASI',
    frmHeader: 'BAŞVURU FORMU ŞABLONU',
    frmTitle: 'Başvuru ve Onay Formu',
    frmIntro: 'Ad soyad bilginiz forma otomatik aktarılır; kalan alanları Doldur ve İmzala ile tamamlayın.',
    frmFields: ['Ad Soyad', 'Konu / Talep Başlığı', 'Açıklama / Notlar'],
    frmTypeLabel: 'Talep Türü',
    frmTypes: ['Yeni Başvuru', 'Bilgi Güncelleme', 'Onay / Yetki', 'Diğer'],
    frmDeclTitle: 'Beyan ve Onay',
    frmDeclBody: 'Yukarıda yer alan bilgilerin doğru ve güncel olduğunu beyan ederim.',
    frmSign1: 'BAŞVURU SAHİBİ İMZA',
    frmSign2: 'ONAY VE TARİH',
  },
  en: {
    locale: 'en-US',
    pageLabel: 'Page',
    notSpecified: 'Not specified',
    nameLabel: 'Full Name',
    dateLabel: 'Date',
    repHeader: 'REPORT TEMPLATE',
    repTitle: 'General Report Template',
    repKicker: 'DOCUMENT TITLE',
    repLine1: 'Project or Period',
    repLine2: 'Report',
    repIntro: 'Use Edit → Text to customize this template with your own headings, summary, and figures.',
    repMetrics: ['METRIC 1', 'METRIC 2', 'METRIC 3'],
    repMetricHint: 'Click to add value',
    repSec1: '1. Summary & Purpose',
    repPreparedBy: 'Prepared by',
    repHeader2: 'DETAIL TABLE',
    repSec2: '2. Findings & Notes',
    repCols: ['Item / Topic', 'Status', 'Date', 'Notes'],
    repApproval: 'Approval & Signature',
    repSignHint: 'Use Fill & Sign to place your signature here.',
    conHeader: 'SERVICE CONTRACT TEMPLATE',
    conTitle: 'Service Contract Template',
    conLine1: 'Service & Consulting',
    conLine2: 'Agreement',
    conMeta: 'Term: __________ · Jurisdiction: __________',
    conParty1: 'PARTY 1 — CLIENT',
    conParty2: 'PARTY 2 — PROVIDER',
    conClauses1: [
      ['Clause 1 — Subject', 'This agreement sets out the scope, schedule, and mutual obligations for the services agreed between the parties.'],
      ['Clause 2 — Scope & Timeline', 'Deliverables and milestones are defined by mutual agreement. Use the Text tool to add custom terms here.'],
      ['Clause 3 — Fees & Payment', 'Total fee: ______________________   Payment schedule & due date: ______________________'],
      ['Clause 4 — Confidentiality', 'Both parties agree to keep all personal and commercial information shared under this agreement confidential.'],
    ],
    conHeader2: 'SIGNATURE BLOCK',
    conClauses2: [
      ['Clause 5 — Intellectual Property', 'Usage and transfer rights for deliverables created under this agreement are defined in writing by both parties.'],
      ['Clause 6 — Termination', 'Either party may terminate this agreement upon written notice. Notice period: ________ days.'],
      ['Clause 7 — Dispute Resolution', 'Competent jurisdiction for disputes arising from this agreement: __________________________.'],
    ],
    conApproval: 'Approval & Signatures',
    conSign1: 'CLIENT SIGNATURE',
    conSign2: 'PROVIDER SIGNATURE',
    frmHeader: 'APPLICATION FORM TEMPLATE',
    frmTitle: 'Application & Approval Form',
    frmIntro: 'Your full name is filled in automatically; complete the remaining fields using Fill & Sign.',
    frmFields: ['Full Name', 'Subject / Request Title', 'Description / Notes'],
    frmTypeLabel: 'Request Type',
    frmTypes: ['New Application', 'Information Update', 'Approval / Authorization', 'Other'],
    frmDeclTitle: 'Declaration & Approval',
    frmDeclBody: 'I declare that the information provided above is accurate and up to date.',
    frmSign1: 'APPLICANT SIGNATURE',
    frmSign2: 'APPROVAL & DATE',
  },
  es: {
    locale: 'es-ES',
    pageLabel: 'Página',
    notSpecified: 'No especificado',
    nameLabel: 'Nombre completo',
    dateLabel: 'Fecha',
    repHeader: 'PLANTILLA DE INFORME',
    repTitle: 'Plantilla de informe general',
    repKicker: 'TÍTULO DEL DOCUMENTO',
    repLine1: 'Informe de proyecto',
    repLine2: 'o período',
    repIntro: 'Use Editar → Texto para personalizar esta plantilla con sus títulos, resumen y datos.',
    repMetrics: ['INDICADOR 1', 'INDICADOR 2', 'INDICADOR 3'],
    repMetricHint: 'Haga clic para agregar',
    repSec1: '1. Resumen y objetivo',
    repPreparedBy: 'Preparado por',
    repHeader2: 'TABLA DE DETALLES',
    repSec2: '2. Hallazgos y notas',
    repCols: ['Tema / Elemento', 'Estado', 'Fecha', 'Nota'],
    repApproval: 'Aprobación y firma',
    repSignHint: 'Use Rellenar y firmar para añadir su firma.',
    conHeader: 'CONTRATO DE SERVICIOS',
    conTitle: 'Plantilla de contrato de servicios',
    conLine1: 'Contrato de servicios',
    conLine2: 'y consultoría',
    conMeta: 'Plazo: __________ · Jurisdicción: __________',
    conParty1: 'PARTE 1 — CLIENTE',
    conParty2: 'PARTE 2 — PROVEEDOR',
    conClauses1: [
      ['Cláusula 1 — Objeto', 'Este contrato regula el alcance, el calendario y las obligaciones mutuas del servicio acordado.'],
      ['Cláusula 2 — Alcance y plazo', 'Los entregables e hitos se definen de común acuerdo entre las partes.'],
      ['Cláusula 3 — Honorarios y pago', 'Importe total: ______________________   Vencimiento: ______________________'],
      ['Cláusula 4 — Confidencialidad', 'Las partes mantendrán la confidencialidad de toda la información compartida.'],
    ],
    conHeader2: 'BLOQUE DE FIRMAS',
    conClauses2: [
      ['Cláusula 5 — Propiedad intelectual', 'Los derechos de uso de los entregables se acordarán por escrito.'],
      ['Cláusula 6 — Rescisión', 'Cualquiera de las partes podrá rescindir el contrato con previo aviso de ________ días.'],
      ['Cláusula 7 — Resolución de disputas', 'Jurisdicción competente: __________________________.'],
    ],
    conApproval: 'Aprobación y firmas',
    conSign1: 'FIRMA DEL CLIENTE',
    conSign2: 'FIRMA DEL PROVEEDOR',
    frmHeader: 'FORMULARIO DE SOLICITUD',
    frmTitle: 'Formulario de solicitud y aprobación',
    frmIntro: 'Su nombre se rellena automáticamente; complete el resto con Rellenar y firmar.',
    frmFields: ['Nombre completo', 'Asunto / Título', 'Descripción / Notas'],
    frmTypeLabel: 'Tipo de solicitud',
    frmTypes: ['Nueva solicitud', 'Actualización', 'Aprobación / Permiso', 'Otro'],
    frmDeclTitle: 'Declaración',
    frmDeclBody: 'Declaro que la información anterior es correcta y está actualizada.',
    frmSign1: 'FIRMA DEL SOLICITANTE',
    frmSign2: 'APROBACIÓN Y FECHA',
  },
  fr: {
    locale: 'fr-FR',
    pageLabel: 'Page',
    notSpecified: 'Non précisé',
    nameLabel: 'Nom complet',
    dateLabel: 'Date',
    repHeader: 'MODÈLE DE RAPPORT',
    repTitle: 'Modèle de rapport général',
    repKicker: 'TITRE DU DOCUMENT',
    repLine1: 'Rapport de projet',
    repLine2: 'ou de période',
    repIntro: 'Utilisez Modifier → Texte pour personnaliser ce modèle avec vos données.',
    repMetrics: ['INDICATEUR 1', 'INDICATEUR 2', 'INDICATEUR 3'],
    repMetricHint: 'Cliquez pour ajouter',
    repSec1: '1. Résumé et objectif',
    repPreparedBy: 'Préparé par',
    repHeader2: 'TABLEAU DÉTAILLÉ',
    repSec2: '2. Constats et notes',
    repCols: ['Élément', 'Statut', 'Date', 'Note'],
    repApproval: 'Approbation et signature',
    repSignHint: 'Utilisez Remplir et signer pour placer votre signature.',
    conHeader: 'CONTRAT DE PRESTATION',
    conTitle: 'Modèle de contrat de services',
    conLine1: 'Contrat de prestation',
    conLine2: 'de services',
    conMeta: 'Durée : __________ · Juridiction : __________',
    conParty1: 'PARTIE 1 — CLIENT',
    conParty2: 'PARTIE 2 — PRESTATAIRE',
    conClauses1: [
      ['Article 1 — Objet', 'Le présent contrat définit le périmètre, le calendrier et les obligations réciproques.'],
      ['Article 2 — Périmètre', 'Les livrables et jalons sont déterminés d’un commun accord.'],
      ['Article 3 — Prix et paiement', 'Montant total : ______________________   Échéance : ______________________'],
      ['Article 4 — Confidentialité', 'Les parties s’engagent à garder confidentielles toutes les informations échangées.'],
    ],
    conHeader2: 'BLOC SIGNATURES',
    conClauses2: [
      ['Article 5 — Propriété intellectuelle', 'Les droits d’utilisation des livrables sont fixés par écrit.'],
      ['Article 6 — Résiliation', 'Chaque partie peut résilier avec un préavis écrit de ________ jours.'],
      ['Article 7 — Litiges', 'Juridiction compétente : __________________________.'],
    ],
    conApproval: 'Approbation et signatures',
    conSign1: 'SIGNATURE DU CLIENT',
    conSign2: 'SIGNATURE DU PRESTATAIRE',
    frmHeader: 'FORMULAIRE DE DEMANDE',
    frmTitle: 'Formulaire de demande et d’accord',
    frmIntro: 'Votre nom est prérempli ; complétez le reste via Remplir et signer.',
    frmFields: ['Nom complet', 'Objet / Demande', 'Description / Notes'],
    frmTypeLabel: 'Type de demande',
    frmTypes: ['Nouvelle demande', 'Mise à jour', 'Approbation', 'Autre'],
    frmDeclTitle: 'Déclaration',
    frmDeclBody: 'Je déclare que les informations ci-dessus sont exactes et à jour.',
    frmSign1: 'SIGNATURE DU DEMANDEUR',
    frmSign2: 'APPROBATION ET DATE',
  },
  de: {
    locale: 'de-DE',
    pageLabel: 'Seite',
    notSpecified: 'Nicht angegeben',
    nameLabel: 'Vollständiger Name',
    dateLabel: 'Datum',
    repHeader: 'BERICHTSVORLAGE',
    repTitle: 'Allgemeine Berichtsvorlage',
    repKicker: 'DOKUMENTTITEL',
    repLine1: 'Projekt- oder',
    repLine2: 'Periodenbericht',
    repIntro: 'Nutzen Sie Bearbeiten → Text, um diese Vorlage mit eigenen Inhalten zu füllen.',
    repMetrics: ['KENNZAHL 1', 'KENNZAHL 2', 'KENNZAHL 3'],
    repMetricHint: 'Zum Ergänzen klicken',
    repSec1: '1. Zusammenfassung & Ziel',
    repPreparedBy: 'Erstellt von',
    repHeader2: 'DETAILTABELLE',
    repSec2: '2. Ergebnisse & Notizen',
    repCols: ['Punkt / Thema', 'Status', 'Datum', 'Notiz'],
    repApproval: 'Freigabe & Unterschrift',
    repSignHint: 'Verwenden Sie Ausfüllen & Unterschreiben.',
    conHeader: 'DIENSTLEISTUNGSVERTRAG',
    conTitle: 'Dienstleistungsvertrag-Vorlage',
    conLine1: 'Dienstleistungs- und',
    conLine2: 'Beratungsvertrag',
    conMeta: 'Laufzeit: __________ · Gerichtsstand: __________',
    conParty1: 'PARTEI 1 — AUFTRAGGEBER',
    conParty2: 'PARTEI 2 — AUFTRAGNEHMER',
    conClauses1: [
      ['§ 1 — Vertragsgegenstand', 'Dieser Vertrag regelt Umfang, Zeitplan und gegenseitige Pflichten der vereinbarten Leistung.'],
      ['§ 2 — Leistungsumfang', 'Liefergegenstände und Meilensteine werden einvernehmlich festgelegt.'],
      ['§ 3 — Vergütung', 'Gesamtbetrag: ______________________   Zahlungsziel: ______________________'],
      ['§ 4 — Vertraulichkeit', 'Beide Parteien behandeln alle geteilten Daten streng vertraulich.'],
    ],
    conHeader2: 'UNTERSCHRIFTEN',
    conClauses2: [
      ['§ 5 — Nutzungsrechte', 'Rechte an Arbeitsergebnissen werden schriftlich geregelt.'],
      ['§ 6 — Kündigung', 'Kündigungsfrist bei schriftlicher Mitteilung: ________ Tage.'],
      ['§ 7 — Gerichtsstand', 'Zuständiges Gericht: __________________________.'],
    ],
    conApproval: 'Freigabe & Unterschriften',
    conSign1: 'UNTERSCHRIFT AUFTRAGGEBER',
    conSign2: 'UNTERSCHRIFT AUFTRAGNEHMER',
    frmHeader: 'ANTRAGSFORMULAR',
    frmTitle: 'Antrags- und Freigabeformular',
    frmIntro: 'Ihr Name wird automatisch eingetragen; ergänzen Sie den Rest mit Ausfüllen & Unterschreiben.',
    frmFields: ['Vollständiger Name', 'Betreff / Antrag', 'Beschreibung / Notizen'],
    frmTypeLabel: 'Antragsart',
    frmTypes: ['Neuantrag', 'Datenänderung', 'Freigabe', 'Sonstiges'],
    frmDeclTitle: 'Erklärung',
    frmDeclBody: 'Ich bestätige, dass die oben gemachten Angaben richtig und aktuell sind.',
    frmSign1: 'UNTERSCHRIFT ANTRAGSTELLER',
    frmSign2: 'FREIGABE & DATUM',
  },
  pt: {
    locale: 'pt-BR',
    pageLabel: 'Página',
    notSpecified: 'Não informado',
    nameLabel: 'Nome completo',
    dateLabel: 'Data',
    repHeader: 'MODELO DE RELATÓRIO',
    repTitle: 'Modelo de relatório geral',
    repKicker: 'TÍTULO DO DOCUMENTO',
    repLine1: 'Relatório de projeto',
    repLine2: 'ou período',
    repIntro: 'Use Editar → Texto para personalizar este modelo com seus dados.',
    repMetrics: ['INDICADOR 1', 'INDICADOR 2', 'INDICADOR 3'],
    repMetricHint: 'Clique para adicionar',
    repSec1: '1. Resumo e objetivo',
    repPreparedBy: 'Preparado por',
    repHeader2: 'TABELA DE DETALHES',
    repSec2: '2. Resultados e notas',
    repCols: ['Item / Tópico', 'Status', 'Data', 'Nota'],
    repApproval: 'Aprovação e assinatura',
    repSignHint: 'Use Preencher e assinar para inserir sua assinatura.',
    conHeader: 'CONTRATO DE SERVIÇOS',
    conTitle: 'Modelo de contrato de serviços',
    conLine1: 'Contrato de prestação',
    conLine2: 'de serviços',
    conMeta: 'Prazo: __________ · Foro: __________',
    conParty1: 'PARTE 1 — CONTRATANTE',
    conParty2: 'PARTE 2 — CONTRATADO',
    conClauses1: [
      ['Cláusula 1 — Objeto', 'Este contrato estabelece o escopo, prazo e obrigações entre as partes.'],
      ['Cláusula 2 — Escopo', 'Entregas e etapas serão definidas de comum acordo.'],
      ['Cláusula 3 — Pagamento', 'Valor total: ______________________   Vencimento: ______________________'],
      ['Cláusula 4 — Sigilo', 'As partes comprometem-se a manter confidencialidade das informações.'],
    ],
    conHeader2: 'ASSINATURAS',
    conClauses2: [
      ['Cláusula 5 — Propriedade intelectual', 'Os direitos de uso das entregas serão definidos por escrito.'],
      ['Cláusula 6 — Rescisão', 'Qualquer parte pode rescindir mediante aviso prévio de ________ dias.'],
      ['Cláusula 7 — Foro', 'Foro competente: __________________________.'],
    ],
    conApproval: 'Aprovação e assinaturas',
    conSign1: 'ASSINATURA CONTRATANTE',
    conSign2: 'ASSINATURA CONTRATADO',
    frmHeader: 'FORMULÁRIO DE SOLICITAÇÃO',
    frmTitle: 'Formulário de solicitação e aprovação',
    frmIntro: 'Seu nome é preenchido automaticamente; complete os demais campos com Preencher e assinar.',
    frmFields: ['Nome completo', 'Assunto / Solicitação', 'Descrição / Notas'],
    frmTypeLabel: 'Tipo de solicitação',
    frmTypes: ['Nova solicitação', 'Atualização', 'Aprovação', 'Outro'],
    frmDeclTitle: 'Declaração',
    frmDeclBody: 'Declaro que as informações acima são verdadeiras e atualizadas.',
    frmSign1: 'ASSINATURA DO SOLICITANTE',
    frmSign2: 'APROVAÇÃO E DATA',
  },
  ru: {
    locale: 'ru-RU',
    pageLabel: 'Стр.',
    notSpecified: 'Не указано',
    nameLabel: 'Имя и фамилия',
    dateLabel: 'Дата',
    repHeader: 'ШАБЛОН ОТЧЁТА',
    repTitle: 'Общий шаблон отчёта',
    repKicker: 'ЗАГОЛОВОК ДОКУМЕНТА',
    repLine1: 'Отчёт по проекту',
    repLine2: 'или периоду',
    repIntro: 'Используйте Правка → Текст, чтобы заполнить шаблон своими данными.',
    repMetrics: ['ПОКАЗАТЕЛЬ 1', 'ПОКАЗАТЕЛЬ 2', 'ПОКАЗАТЕЛЬ 3'],
    repMetricHint: 'Нажмите для ввода',
    repSec1: '1. Краткое содержание',
    repPreparedBy: 'Подготовил(а)',
    repHeader2: 'ТАБЛИЦА ДЕТАЛЕЙ',
    repSec2: '2. Результаты и заметки',
    repCols: ['Пункт / Тема', 'Статус', 'Дата', 'Примечание'],
    repApproval: 'Утверждение и подпись',
    repSignHint: 'Используйте панель «Заполнить и подписать».',
    conHeader: 'ДОГОВОР ОКАЗАНИЯ УСЛУГ',
    conTitle: 'Шаблон договора услуг',
    conLine1: 'Договор оказания',
    conLine2: 'консультационных услуг',
    conMeta: 'Срок: __________ · Подсудность: __________',
    conParty1: 'СТОРОНА 1 — ЗАКАЗЧИК',
    conParty2: 'СТОРОНА 2 — ИСПОЛНИТЕЛЬ',
    conClauses1: [
      ['Пункт 1 — Предмет договора', 'Настоящий договор определяет объём, сроки и взаимные обязательства сторон.'],
      ['Пункт 2 — Объём и этапы', 'Результаты и этапы выполнения определяются по взаимному согласованию.'],
      ['Пункт 3 — Оплата', 'Сумма: ______________________   Срок оплаты: ______________________'],
      ['Пункт 4 — Конфиденциальность', 'Стороны обязуются соблюдать конфиденциальность полученной информации.'],
    ],
    conHeader2: 'ПОДПИСИ СТОРОН',
    conClauses2: [
      ['Пункт 5 — Интеллектуальная собственность', 'Порядок передачи прав определяется письменным соглашением сторон.'],
      ['Пункт 6 — Расторжение', 'Уведомление о расторжении направляется за ________ дней.'],
      ['Пункт 7 — Споры', 'Компетентный суд: __________________________.'],
    ],
    conApproval: 'Согласование и подписи',
    conSign1: 'ПОДПИСЬ ЗАКАЗЧИКА',
    conSign2: 'ПОДПИСЬ ИСПОЛНИТЕЛЯ',
    frmHeader: 'ФОРМА ЗАЯВКИ',
    frmTitle: 'Форма заявки и согласования',
    frmIntro: 'Ваше имя подставляется автоматически; остальное заполните через «Заполнить и подписать».',
    frmFields: ['Имя и фамилия', 'Тема / Заголовок', 'Описание / Примечания'],
    frmTypeLabel: 'Тип заявки',
    frmTypes: ['Новая заявка', 'Обновление данных', 'Согласование', 'Другое'],
    frmDeclTitle: 'Подтверждение',
    frmDeclBody: 'Подтверждаю достоверность и актуальность указанных выше сведений.',
    frmSign1: 'ПОДПИСЬ ЗАЯВИТЕЛЯ',
    frmSign2: 'СОГЛАСОВАНИЕ И ДАТА',
  },
  zh: {
    locale: 'zh-CN',
    pageLabel: '第',
    notSpecified: '未填写',
    nameLabel: '姓名',
    dateLabel: '日期',
    repHeader: '报告模板',
    repTitle: '通用报告模板',
    repKicker: '文档标题',
    repLine1: '项目或周期',
    repLine2: '总结报告',
    repIntro: '使用 编辑 → 文本 工具填写您自己的标题、摘要与数据。',
    repMetrics: ['关键指标 1', '关键指标 2', '关键指标 3'],
    repMetricHint: '点击添加数值',
    repSec1: '1. 摘要与目标',
    repPreparedBy: '编制人',
    repHeader2: '详细清单',
    repSec2: '2. 结果与备注',
    repCols: ['事项', '状态', '日期', '备注'],
    repApproval: '审批与签字',
    repSignHint: '请使用“填写并签名”面板添加签名。',
    conHeader: '服务合同模板',
    conTitle: '服务合同模板',
    conLine1: '服务与咨询',
    conLine2: '合作协议',
    conMeta: '期限：__________ · 管辖地：__________',
    conParty1: '甲方 — 委托方',
    conParty2: '乙方 — 服务方',
    conClauses1: [
      ['第一条 合同标的', '本协议约定双方商定的服务范围、交付进度及各自义务。'],
      ['第二条 服务范围', '具体交付内容和阶段节点由双方协商确定。'],
      ['第三条 费用与支付', '总金额：______________________   付款期限：______________________'],
      ['第四条 保密条款', '双方须对本协议涉及的所有商业与个人信息严格保密。'],
    ],
    conHeader2: '签字栏',
    conClauses2: [
      ['第五条 知识产权', '交付成果的使用与归属权由双方书面确认。'],
      ['第六条 解除合同', '任一方提前 ________ 日书面通知即可解除本协议。'],
      ['第七条 争议解决', '管辖法院或仲裁机构：__________________________。'],
    ],
    conApproval: '确认与签字',
    conSign1: '甲方签字',
    conSign2: '乙方签字',
    frmHeader: '申请表模板',
    frmTitle: '申请与审批表',
    frmIntro: '姓名已自动填入，请使用“填写并签名”完成其余栏目。',
    frmFields: ['姓名', '主题 / 申请标题', '说明 / 备注'],
    frmTypeLabel: '申请类型',
    frmTypes: ['新申请', '信息更新', '审批 / 授权', '其他'],
    frmDeclTitle: '声明与确认',
    frmDeclBody: '本人声明以上填写内容真实、准确且最新。',
    frmSign1: '申请人签名',
    frmSign2: '审批与日期',
  },
  ja: {
    locale: 'ja-JP',
    pageLabel: 'ページ',
    notSpecified: '未入力',
    nameLabel: '氏名',
    dateLabel: '日付',
    repHeader: 'レポートテンプレート',
    repTitle: '汎用レポートテンプレート',
    repKicker: '文書タイトル',
    repLine1: 'プロジェクト・期間',
    repLine2: 'レポート',
    repIntro: '「編集 → テキスト」ツールで見出し・概要・数値を自由に編集できます。',
    repMetrics: ['指標 1', '指標 2', '指標 3'],
    repMetricHint: 'クリックして入力',
    repSec1: '1. 概要と目的',
    repPreparedBy: '作成者',
    repHeader2: '詳細一覧',
    repSec2: '2. 結果・メモ',
    repCols: ['項目', '状況', '日付', '備考'],
    repApproval: '承認・署名',
    repSignHint: '「入力して署名」パネルから署名を追加できます。',
    conHeader: '業務委託契約テンプレート',
    conTitle: '業務委託契約書テンプレート',
    conLine1: '業務委託・',
    conLine2: 'コンサルティング契約書',
    conMeta: '期間：__________ · 管轄：__________',
    conParty1: '甲 — 委託者',
    conParty2: '乙 — 受託者',
    conClauses1: [
      ['第1条 目的', '本契約は、双方合意の業務範囲、納期、義務を定めます。'],
      ['第2条 業務範囲', '成果物および進行日程は双方協議のうえ決定します。'],
      ['第3条 報酬・支払', '合計金額：______________________   支払期日：______________________'],
      ['第4条 秘密保持', '両当事者は本契約で得た情報を厳重に秘密保持します。'],
    ],
    conHeader2: '署名欄',
    conClauses2: [
      ['第5条 知的財産権', '成果物の利用および帰属条件は書面にて定めます。'],
      ['第6条 解除', '一方の当事者は ________ 日前の書面通知により解除できます。'],
      ['第7条 紛争解決', '合意管轄裁判所：__________________________。'],
    ],
    conApproval: '確認および署名',
    conSign1: '甲 署名',
    conSign2: '乙 署名',
    frmHeader: '申請書テンプレート',
    frmTitle: '申請・承認フォーム',
    frmIntro: '氏名は自動入力されます。残りの項目は「入力して署名」で記入してください。',
    frmFields: ['氏名', '件名 / 申請タイトル', '詳細 / 備考'],
    frmTypeLabel: '申請区分',
    frmTypes: ['新規申請', '情報変更', '承認 / 権限', 'その他'],
    frmDeclTitle: '確認・宣誓',
    frmDeclBody: '上記の記載内容が正確かつ最新であることを確認いたします。',
    frmSign1: '申請者署名',
    frmSign2: '承認および日付',
  },
};

function dataUrlToBytes(url: string): Uint8Array {
  const b64 = url.split(',')[1] || '';
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function fieldOrLine(value: string | undefined, fallback = '________________________'): string {
  return value && value.trim() ? value.trim() : fallback;
}

function todayFormatted(locale: string): string {
  try {
    return new Date().toLocaleDateString(locale, {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return new Date().toLocaleDateString('en-US');
  }
}

const CANVAS_SANS = '"Noto Sans CJK SC", "Noto Sans CJK JP", "PingFang SC", "Hiragino Sans", "DM Sans", -apple-system, sans-serif';
const CANVAS_DISPLAY = '"Noto Sans CJK SC", "Noto Sans CJK JP", "PingFang SC", "Hiragino Sans", "Plus Jakarta Sans", -apple-system, sans-serif';

async function addCanvasPage(
  pdf: PDFDocument,
  searchableFont: Awaited<ReturnType<PDFDocument['embedFont']>> | null,
  useUnicodeFont: boolean,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => string[]
) {
  const w = 1190;
  const h = 1684;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  const searchableLines = draw(ctx, w, h);

  const imgBytes = dataUrlToBytes(canvas.toDataURL('image/jpeg', 0.92));
  const img = await pdf.embedJpg(imgBytes);
  const page = pdf.addPage([595.28, 841.89]);
  page.drawImage(img, { x: 0, y: 0, width: 595.28, height: 841.89 });

  if (searchableFont) {
    const topY = 780;
    const lineStep = Math.max(14, Math.min(28, 680 / Math.max(1, searchableLines.length)));
    searchableLines.forEach((line, idx) => {
      if (!line.trim()) return;
      if (useUnicodeFont && hasCjkText(line)) return;
      const safe = useUnicodeFont ? line.slice(0, 120) : toWinAnsiSafe(line).slice(0, 120);
      if (!safe.trim()) return;
      try {
        page.drawText(safe, {
          x: 48,
          y: Math.max(36, topY - idx * lineStep),
          size: 9,
          font: searchableFont,
          opacity: 0,
        });
      } catch {
        // skip unsupported glyph silently
      }
    });
  }
}

function drawHeaderBand(ctx: CanvasRenderingContext2D, w: number, left: string, right: string) {
  ctx.fillStyle = '#C8282B';
  ctx.fillRect(88, 74, 48, 6);
  ctx.fillStyle = '#6E7485';
  ctx.font = `600 18px ${CANVAS_SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText(left, 88, 114);
  ctx.textAlign = 'right';
  ctx.fillText(right, w - 88, 114);
  ctx.textAlign = 'left';
  ctx.strokeStyle = '#E4E6EB';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(88, 134);
  ctx.lineTo(w - 88, 134);
  ctx.stroke();
}

function drawFooter(ctx: CanvasRenderingContext2D, w: number, h: number, label: string, pageNum: string) {
  ctx.strokeStyle = '#E4E6EB';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(88, h - 92);
  ctx.lineTo(w - 88, h - 92);
  ctx.stroke();
  ctx.fillStyle = '#6E7485';
  ctx.font = `500 18px ${CANVAS_SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText(label, 88, h - 56);
  ctx.textAlign = 'right';
  ctx.fillText(pageNum, w - 88, h - 56);
  ctx.textAlign = 'left';
}

function drawParagraph(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const lines = wrapTextForWidth(text, maxWidth, (s) => ctx.measureText(s).width);
  let curY = y;
  for (const line of lines) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  return curY;
}

export async function generateTemplatePdfBytes(
  templateId: string,
  profile: UserProfile,
  language: AppLanguage = 'tr'
): Promise<Uint8Array> {
  const s = TEMPLATE_STRINGS[language] ?? TEMPLATE_STRINGS.tr;
  const pdf = await PDFDocument.create();
  const isCjk = language === 'zh' || language === 'ja';
  const unicodeFonts = isCjk ? null : await loadUnicodeFonts(pdf);
  const searchableFont = unicodeFonts
    ? unicodeFonts.regular
    : isCjk
      ? null
      : await pdf.embedFont(StandardFonts.Helvetica);
  const useUnicode = Boolean(unicodeFonts);
  const dateText = todayFormatted(s.locale);
  const authorLabel = profile.fullName || '';

  if (templateId === 'service-contract') {
    pdf.setTitle(s.conTitle);
    if (authorLabel) pdf.setAuthor(authorLabel);
    pdf.setCreator('Folio');

    await addCanvasPage(pdf, searchableFont, useUnicode, (ctx, w, h) => {
      drawHeaderBand(ctx, w, s.conHeader, dateText.toUpperCase());
      ctx.fillStyle = '#14161A';
      ctx.font = `700 44px ${CANVAS_DISPLAY}`;
      ctx.fillText(s.conLine1, 88, 224);
      ctx.fillText(s.conLine2, 88, 278);

      ctx.fillStyle = '#525866';
      ctx.font = `500 22px ${CANVAS_SANS}`;
      ctx.fillText(`${s.dateLabel}: ${dateText} · ${s.conMeta}`, 88, 332);

      ctx.fillStyle = '#F7F8FA';
      ctx.fillRect(88, 384, 490, 160);
      ctx.fillRect(612, 384, 490, 160);
      ctx.strokeStyle = '#E4E6EB';
      ctx.strokeRect(88, 384, 490, 160);
      ctx.strokeRect(612, 384, 490, 160);

      ctx.fillStyle = '#6E7485';
      ctx.font = `600 18px ${CANVAS_SANS}`;
      ctx.fillText(s.conParty1, 114, 424);
      ctx.fillText(s.conParty2, 638, 424);

      ctx.fillStyle = '#14161A';
      ctx.font = `700 21px ${CANVAS_DISPLAY}`;
      ctx.fillText(`${s.nameLabel}: ___________________`, 114, 472, 438);
      ctx.fillText(`${s.nameLabel}: ${fieldOrLine(profile.fullName, '___________________')}`, 638, 472, 438);

      let y = 620;
      for (const [title, body] of s.conClauses1) {
        ctx.fillStyle = '#14161A';
        ctx.font = `700 24px ${CANVAS_DISPLAY}`;
        ctx.fillText(title, 88, y);
        y += 38;
        ctx.fillStyle = '#374151';
        ctx.font = `400 21px ${CANVAS_SANS}`;
        y = drawParagraph(ctx, body, 88, y, w - 176, 33) + 46;
      }

      drawFooter(ctx, w, h, s.conTitle, `${s.pageLabel} 1 / 2`);
      return [s.conTitle, profile.fullName, ...s.conClauses1.flatMap(([t, b]) => [t, b])];
    });

    await addCanvasPage(pdf, searchableFont, useUnicode, (ctx, w, h) => {
      drawHeaderBand(ctx, w, s.conHeader, s.conHeader2);
      let y = 210;
      for (const [title, body] of s.conClauses2) {
        ctx.fillStyle = '#14161A';
        ctx.font = `700 24px ${CANVAS_DISPLAY}`;
        ctx.fillText(title, 88, y);
        y += 38;
        ctx.fillStyle = '#374151';
        ctx.font = `400 21px ${CANVAS_SANS}`;
        y = drawParagraph(ctx, body, 88, y, w - 176, 33) + 46;
      }

      ctx.fillStyle = '#14161A';
      ctx.font = `700 26px ${CANVAS_DISPLAY}`;
      ctx.fillText(s.conApproval, 88, 760);

      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(88, 810, 490, 210);
      ctx.strokeRect(612, 810, 490, 210);
      ctx.setLineDash([]);

      ctx.fillStyle = '#525866';
      ctx.font = `600 18px ${CANVAS_SANS}`;
      ctx.fillText(s.conSign1, 118, 850);
      ctx.fillText(s.conSign2, 642, 850);
      ctx.fillStyle = '#6E7485';
      ctx.font = `400 18px ${CANVAS_SANS}`;
      ctx.fillText(`${s.nameLabel}: ________________________`, 118, 956, 430);
      ctx.fillText(`${s.dateLabel}: ____ / ____ / ______`, 118, 990);
      ctx.fillText(`${s.nameLabel}: ${fieldOrLine(profile.fullName)}`, 642, 956, 430);
      ctx.fillText(`${s.dateLabel}: ${dateText}`, 642, 990);

      drawFooter(ctx, w, h, s.conTitle, `${s.pageLabel} 2 / 2`);
      return [...s.conClauses2.map(([t]) => t), s.conApproval];
    });

    return pdf.save();
  }

  if (templateId === 'application-form') {
    pdf.setTitle(s.frmTitle);
    if (authorLabel) pdf.setAuthor(authorLabel);
    pdf.setCreator('Folio');

    await addCanvasPage(pdf, searchableFont, useUnicode, (ctx, w, h) => {
      drawHeaderBand(ctx, w, s.frmHeader, dateText.toUpperCase());
      ctx.fillStyle = '#14161A';
      ctx.font = `700 42px ${CANVAS_DISPLAY}`;
      ctx.fillText(s.frmTitle, 88, 224);
      ctx.fillStyle = '#525866';
      ctx.font = `400 20px ${CANVAS_SANS}`;
      ctx.fillText(s.frmIntro, 88, 268, w - 176);

      const fields: Array<[string, number, number, number, string]> = [
        [s.frmFields[0], 88, 350, 1014, profile.fullName],
        [s.frmFields[1], 88, 466, 1014, ''],
        [s.frmFields[2], 88, 582, 1014, ''],
      ];

      for (const [label, x, y, width, val] of fields) {
        ctx.fillStyle = '#374151';
        ctx.font = `600 18px ${CANVAS_SANS}`;
        ctx.fillText(label, x, y);
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(x, y + 14, width, 62);
        ctx.strokeStyle = '#CBD5E1';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y + 14, width, 62);
        if (val) {
          ctx.fillStyle = '#14161A';
          ctx.font = `500 21px ${CANVAS_SANS}`;
          ctx.fillText(val, x + 18, y + 53, width - 36);
        }
      }

      ctx.fillStyle = '#14161A';
      ctx.font = `700 22px ${CANVAS_DISPLAY}`;
      ctx.fillText(s.frmTypeLabel, 88, 760);
      s.frmTypes.forEach((cat, i) => {
        const cx = 88 + (i % 2) * 510;
        const cy = 804 + Math.floor(i / 2) * 58;
        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(cx, cy - 22, 26, 26);
        ctx.fillStyle = '#374151';
        ctx.font = `500 20px ${CANVAS_SANS}`;
        ctx.fillText(cat, cx + 42, cy - 2);
      });

      ctx.fillStyle = '#14161A';
      ctx.font = `700 22px ${CANVAS_DISPLAY}`;
      ctx.fillText(s.frmDeclTitle, 88, 990);
      ctx.fillStyle = '#4B5563';
      ctx.font = `400 20px ${CANVAS_SANS}`;
      drawParagraph(ctx, s.frmDeclBody, 88, 1032, w - 176, 32);

      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2;
      ctx.strokeRect(88, 1150, 490, 180);
      ctx.strokeRect(612, 1150, 490, 180);
      ctx.fillStyle = '#6E7485';
      ctx.font = `600 17px ${CANVAS_SANS}`;
      ctx.fillText(s.frmSign1, 114, 1188);
      ctx.fillText(s.frmSign2, 638, 1188);
      if (profile.fullName) {
        ctx.fillStyle = '#374151';
        ctx.font = `500 19px ${CANVAS_SANS}`;
        ctx.fillText(profile.fullName, 114, 1304, 438);
      }
      ctx.fillStyle = '#6E7485';
      ctx.font = `400 18px ${CANVAS_SANS}`;
      ctx.fillText(dateText, 638, 1304);

      drawFooter(ctx, w, h, s.frmTitle, `${s.pageLabel} 1 / 1`);
      return [s.frmTitle, profile.fullName];
    });

    return pdf.save();
  }

  // Default: Report Template
  pdf.setTitle(s.repTitle);
  if (authorLabel) pdf.setAuthor(authorLabel);
  pdf.setCreator('Folio');

  await addCanvasPage(pdf, searchableFont, useUnicode, (ctx, w, h) => {
    drawHeaderBand(ctx, w, s.repHeader, dateText.toUpperCase());

    ctx.fillStyle = '#C8282B';
    ctx.font = `600 20px ${CANVAS_SANS}`;
    ctx.fillText(s.repKicker, 88, 250);

    ctx.fillStyle = '#14161A';
    ctx.font = `700 58px ${CANVAS_DISPLAY}`;
    ctx.fillText(s.repLine1, 88, 338);
    ctx.fillText(s.repLine2, 88, 408);

    ctx.fillStyle = '#525866';
    ctx.font = `400 23px ${CANVAS_SANS}`;
    drawParagraph(ctx, s.repIntro, 88, 478, 960, 36);

    ctx.strokeStyle = '#E4E6EB';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(88, 624);
    ctx.lineTo(w - 88, 624);
    ctx.moveTo(88, 790);
    ctx.lineTo(w - 88, 790);
    ctx.stroke();

    s.repMetrics.forEach((label, i) => {
      const kx = 88 + i * 356;
      ctx.fillStyle = '#6E7485';
      ctx.font = `600 17px ${CANVAS_SANS}`;
      ctx.fillText(label, kx, 672);
      ctx.fillStyle = '#CBD5E1';
      ctx.font = `700 40px ${CANVAS_DISPLAY}`;
      ctx.fillText('—', kx, 732);
      ctx.fillStyle = '#94A3B8';
      ctx.font = `400 18px ${CANVAS_SANS}`;
      ctx.fillText(s.repMetricHint, kx, 766);
    });

    ctx.fillStyle = '#14161A';
    ctx.font = `700 26px ${CANVAS_DISPLAY}`;
    ctx.fillText(s.repSec1, 88, 874);
    ctx.strokeStyle = '#E4E6EB';
    ctx.lineWidth = 1.5;
    for (let li = 0; li < 6; li++) {
      const ly = 936 + li * 48;
      ctx.beginPath();
      ctx.moveTo(88, ly);
      ctx.lineTo(w - 88, ly);
      ctx.stroke();
    }

    ctx.fillStyle = '#F7F8FA';
    ctx.fillRect(88, 1280, w - 176, 134);
    ctx.strokeStyle = '#E4E6EB';
    ctx.strokeRect(88, 1280, w - 176, 134);
    ctx.fillStyle = '#14161A';
    ctx.font = `700 22px ${CANVAS_DISPLAY}`;
    ctx.fillText(s.repPreparedBy, 120, 1328);
    ctx.fillStyle = '#525866';
    ctx.font = `400 20px ${CANVAS_SANS}`;
    ctx.fillText(
      `${s.nameLabel}: ${fieldOrLine(profile.fullName, s.notSpecified)}   ·   ${s.dateLabel}: ${dateText}`,
      120,
      1372,
      w - 240
    );

    drawFooter(ctx, w, h, s.repTitle, `${s.pageLabel} 1 / 2`);
    return [s.repTitle, profile.fullName, dateText];
  });

  await addCanvasPage(pdf, searchableFont, useUnicode, (ctx, w, h) => {
    drawHeaderBand(ctx, w, s.repHeader, s.repHeader2);
    ctx.fillStyle = '#14161A';
    ctx.font = `700 36px ${CANVAS_DISPLAY}`;
    ctx.fillText(s.repSec2, 88, 224);

    const tableTop = 290;
    const cols = [88, 460, 680, 900];
    ctx.fillStyle = '#14161A';
    ctx.fillRect(88, tableTop, w - 176, 54);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `600 18px ${CANVAS_SANS}`;
    ctx.fillText(s.repCols[0], cols[0] + 20, tableTop + 34);
    ctx.fillText(s.repCols[1], cols[1], tableTop + 34);
    ctx.fillText(s.repCols[2], cols[2], tableTop + 34);
    ctx.fillText(s.repCols[3], cols[3], tableTop + 34);

    for (let idx = 0; idx < 6; idx++) {
      const ry = tableTop + 54 + idx * 64;
      ctx.fillStyle = idx % 2 === 1 ? '#FAFAFB' : '#FFFFFF';
      ctx.fillRect(88, ry, w - 176, 64);
      ctx.strokeStyle = '#E4E6EB';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(88, ry, w - 176, 64);
    }

    ctx.fillStyle = '#14161A';
    ctx.font = `700 26px ${CANVAS_DISPLAY}`;
    ctx.fillText(s.repApproval, 88, 860);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(88, 906, w - 176, 190);
    ctx.setLineDash([]);
    ctx.fillStyle = '#6E7485';
    ctx.font = `500 20px ${CANVAS_SANS}`;
    ctx.fillText(
      profile.fullName ? `${profile.fullName} — ${s.repSignHint}` : s.repSignHint,
      124,
      1008,
      w - 248
    );

    drawFooter(ctx, w, h, s.repTitle, `${s.pageLabel} 2 / 2`);
    return [s.repSec2, s.repApproval, profile.fullName];
  });

  return pdf.save();
}

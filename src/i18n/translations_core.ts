export interface TranslationBundle {
  // Brand & Top Chrome
  appSubtitle: string;
  navHome: string;
  navEditor: string;
  navTools: string;
  navOrganize: string;
  navCombine: string;
  navCompare: string;
  searchTools: string;
  openPdf: string;
  userInfo: string;
  themeLight: string;
  themeDark: string;
  settings: string;
  savePdf: string;
  newPdf: string;

  // Home View
  heroWelcome: string;
  heroTitle: string;
  heroSubtitle: string;
  createNewPdf: string;
  editMyInfo: string;
  myInfo: string;
  dropTitle: string;
  dropSubtitle: string;
  quickWorkflows: string;
  wfOrganizeTitle: string;
  wfOrganizeDesc: string;
  wfFillSignTitle: string;
  wfFillSignDesc: string;
  wfCombineTitle: string;
  wfCombineDesc: string;
  wfCompareTitle: string;
  wfCompareDesc: string;
  templatesHeading: string;
  templatesWithProfile: string;
  templatesWithoutProfile: string;
  browseAllTools: string;
  openTemplate: string;
  tplReportTitle: string;
  tplReportSub: string;
  tplContractTitle: string;
  tplContractSub: string;
  tplFormTitle: string;
  tplFormSub: string;
  recentsHeading: string;
  recentsEmpty: string;
  colFileName: string;
  colAuthor: string;
  colPages: string;
  colSize: string;
  colDate: string;

  // Editor empty state & Left sidebar
  noDocOpen: string;
  openTemplateBtn: string;
  tabPages: string;
  tabBookmarks: string;
  tabComments: string;
  tabAttachments: string;

  // Tool ribbon
  ribbonSign: string;
  ribbonForms: string;
  ribbonAiTooltip: string;

  // Settings Modal
  settingsLanguage: string;
  settingsAiLabel: string;
  settingsAiDesc: string;
  settingsSpellLabel: string;
  settingsSpellDesc: string;
  settingsTheme: string;
  settingsThemeLight: string;
  settingsThemeDark: string;
  settingsViewMode: string;
  viewContinuous: string;
  viewSingle: string;
  viewTwoPage: string;
  settingsMeasureUnit: string;
  unitMm: string;
  unitCm: string;
  unitIn: string;
  unitPt: string;
  settingsDefaultHandler: string;
  handlerGranted: string;
  handlerDismissed: string;
  handlerUnset: string;
  manage: string;
  settingsProfileTitle: string;
  settingsProfileEmpty: string;
  edit: string;
  settingsShortcuts: string;
  settingsRecentsSummary: string;
  clearHistory: string;
  settingsLocalNote: string;

  // Profile Modal (Name only!)
  profileTitle: string;
  profileDesc: string;
  profileFullName: string;
  profileFullNamePlaceholder: string;
  clear: string;
  cancel: string;
  saveInfo: string;

  // Default Handler Modal
  dhTitle: string;
  dhSubtitle: string;
  dhBody: string;
  dhNoteNative: string;
  dhNoteBrowser: string;
  dhActive: string;
  dhLater: string;
  dhAllow: string;
  dhSaving: string;
  dhFeedbackOs: string;
  dhFeedbackPwa: string;
  dhFeedbackBrowser: string;
  dhFeedbackLater: string;

  // Create PDF Modal
  createTitle: string;
  createBlank: string;
  createFromText: string;
  createFromImages: string;
  docName: string;
  docNamePlaceholder: string;
  authorOptional: string;
  authorFromProfile: string;
  pageSize: string;
  orientation: string;
  portrait: string;
  landscape: string;
  pagesLabel: string;
  textContent: string;
  undo: string;
  spellOn: string;
  spellOff: string;
  aiOn: string;
  aiOff: string;
  textPlaceholder: string;
  aiSuggestLoading: string;
  aiSuggestionLabel: string;
  aiAddTab: string;
  spellNoIssues: string;
  spellReady: string;
  spellCount: string;
  aiCheckBtn: string;
  fixAll: string;
  aiWriteHeading: string;
  aiPromptPlaceholder: string;
  aiWriteBtn: string;
  modeDraft: string;
  modeFormal: string;
  modeSummarize: string;
  modeExpand: string;
  modeSimplify: string;
  modeRewrite: string;
  imagesPrompt: string;
  imagesSelected: string;
  createAndOpen: string;
  creating: string;
  close: string;

  // AI Assistant Panel
  aiPanelTitle: string;
  aiAssistantLabel: string;
  spellCheckLabel: string;
  aiDisabledDesc: string;
  aiEnableBtn: string;
  aiSourceSelected: string;
  aiSourcePage: string;
  aiPromptPanelPlaceholder: string;
  aiExtraPlaceholder: string;
  aiPreparing: string;
  aiApply: string;
  aiResultHeading: string;
  aiAddToPage: string;
  aiCopy: string;
  aiCopied: string;
  aiReplaceSelected: string;
  aiFindings: string;
  aiChecking: string;
  aiCheckSelected: string;
  aiCheckPage: string;
  aiNoText: string;
  aiNoErrorsDeep: string;
  aiNoErrorsFast: string;
  fix: string;

  // Toasts
  toastAiOn: string;
  toastAiOff: string;
  toastSpellOn: string;
  toastSpellOff: string;
  toastProfileSaved: string;
  toastHistoryCleared: string;
  toastAiInserted: string;
  toastCreated: string;
}

export const TRANSLATIONS_CORE: Record<'tr' | 'en' | 'es' | 'fr', TranslationBundle> = {
  tr: {
    appSubtitle: 'Profesyonel PDF Stüdyosu',
    navHome: 'Belgeler',
    navEditor: 'Düzenle',
    navTools: 'Araçlar',
    navOrganize: 'Sayfalar',
    navCombine: 'Birleştir',
    navCompare: 'Karşılaştır',
    searchTools: 'Araç ara',
    openPdf: 'PDF Aç',
    userInfo: 'Kullanıcı bilgileri',
    themeLight: 'Açık tema',
    themeDark: 'Koyu tema',
    settings: 'Ayarlar',
    savePdf: 'PDF Kaydet',
    newPdf: 'Yeni PDF',

    heroWelcome: 'Hoş geldiniz, {name}.',
    heroTitle: 'Belgelerinizi masaüstü hassasiyetinde düzenleyin, imzalayın ve yönetin.',
    heroSubtitle:
      'PDF görüntüleme, metin ve görsel düzenleme, AcroForm oluşturma, kalıcı sansürleme, dosya birleştirme, karşılaştırma ve baskı öncesi denetim — tamamı cihazınızda çevrimdışı çalışır.',
    createNewPdf: 'Yeni PDF Oluştur',
    editMyInfo: 'Bilgilerimi Düzenle',
    myInfo: 'Kullanıcı Bilgilerim',
    dropTitle: 'PDF veya görsel bırakın',
    dropSubtitle: 'Dosyalarınız cihazınızda işlenir, sunucuya yüklenmez.',
    quickWorkflows: 'Hızlı İş Akışları',
    wfOrganizeTitle: 'Sayfaları Düzenle',
    wfOrganizeDesc: 'Sırala, döndür, çoğalt, böl ve ayıkla.',
    wfFillSignTitle: 'Doldur ve İmzala',
    wfFillSignDesc: 'İmza çiz, kaydet ve forma yerleştir.',
    wfCombineTitle: 'Dosyaları Birleştir',
    wfCombineDesc: 'Çoklu PDF ve görselleri tek belgede topla.',
    wfCompareTitle: 'Dosyaları Karşılaştır',
    wfCompareDesc: 'İki sürüm arasındaki metin farklarını bul.',
    templatesHeading: 'Boş Şablonlardan Başla',
    templatesWithProfile: 'Kayıtlı adınız şablonlara otomatik aktarılır ({name}).',
    templatesWithoutProfile: 'İsterseniz Kullanıcı Bilgilerim bölümünden adınızı girerek şablonları otomatik doldurabilirsiniz.',
    browseAllTools: 'Tüm araçları incele',
    openTemplate: 'Şablonu Aç',
    tplReportTitle: 'Genel Rapor Şablonu',
    tplReportSub: '2 sayfa · Özet, tablo alanları ve onay bloğu',
    tplContractTitle: 'Hizmet Sözleşmesi Şablonu',
    tplContractSub: '2 sayfa · Taraf bilgileri, maddeler ve imza alanı',
    tplFormTitle: 'Başvuru ve Onay Formu Şablonu',
    tplFormSub: '1 sayfa · Doldur ve İmzala / AcroForm için hazır',
    recentsHeading: 'Son Açılan Belgeler',
    recentsEmpty:
      'Henüz açılmış veya oluşturulmuş bir belgeniz yok. Bilgisayarınızdan bir PDF açtığınızda veya yeni bir belge oluşturduğunuzda burada listelenir.',
    colFileName: 'Dosya Adı',
    colAuthor: 'Yazar',
    colPages: 'Sayfa',
    colSize: 'Boyut',
    colDate: 'Tarih',

    noDocOpen: 'Açık bir belge yok. Yeni bir PDF oluşturun veya bilgisayarınızdan açın.',
    openTemplateBtn: 'Şablon Aç',
    tabPages: 'Sayfa',
    tabBookmarks: 'Yer İmi',
    tabComments: 'Yorum',
    tabAttachments: 'Ek',

    ribbonSign: 'İmzala',
    ribbonForms: 'Formlar',
    ribbonAiTooltip: 'Yapay Zeka ve Yazım',

    settingsLanguage: 'Uygulama Dili',
    settingsAiLabel: 'Yapay Zeka Yazı Asistanı',
    settingsAiDesc: 'Yazarken devam önerileri verir, metin yazar ve düzenler.',
    settingsSpellLabel: 'Yazım Yanlışı Düzeltici',
    settingsSpellDesc: 'Word tarzı kırmızı dalgalı alt çizgi ve tek tıkla düzeltme.',
    settingsTheme: 'Görünüm Teması',
    settingsThemeLight: 'Açık',
    settingsThemeDark: 'Koyu',
    settingsViewMode: 'Sayfa Görünümü',
    viewContinuous: 'Sürekli',
    viewSingle: 'Tek Sayfa',
    viewTwoPage: 'Çift Sayfa',
    settingsMeasureUnit: 'Ölçüm Birimi',
    unitMm: 'Milimetre (mm)',
    unitCm: 'Santimetre (cm)',
    unitIn: 'İnç (in)',
    unitPt: 'Punto (pt)',
    settingsDefaultHandler: 'Varsayılan PDF Açıcı',
    handlerGranted: 'Varsayılan PDF açıcı izni verildi',
    handlerDismissed: 'Şimdilik ertelendi',
    handlerUnset: 'Henüz ayarlanmadı',
    manage: 'Yönet',
    settingsProfileTitle: 'Kullanıcı Bilgileri',
    settingsProfileEmpty: 'Henüz bilgi girilmedi',
    edit: 'Düzenle',
    settingsShortcuts: 'Klavye Kısayolları',
    settingsRecentsSummary: '{recents} son belge · {sigs} kayıtlı imza',
    clearHistory: 'Geçmişi Temizle',
    settingsLocalNote: 'Ayarlarınız cihazınızda yerel olarak saklanır.',

    profileTitle: 'Kullanıcı Bilgileri',
    profileDesc:
      'Buraya girdiğiniz ad yalnızca cihazınızda saklanır ve yeni PDF oluştururken, şablonlarda, imzalarda ve yorumlarda yazar bilgisi olarak otomatik kullanılır.',
    profileFullName: 'Ad Soyad',
    profileFullNamePlaceholder: 'Adınız Soyadınız',
    clear: 'Temizle',
    cancel: 'Vazgeç',
    saveInfo: 'Bilgileri Kaydet',

    dhTitle: 'Folio varsayılan PDF açıcı olsun mu?',
    dhSubtitle: 'macOS dosya ilişkilendirme izni',
    dhBody:
      'İzin verdiğinizde bilgisayarınızdaki herhangi bir .pdf dosyasına çift tıkladığınızda belge doğrudan Folio içinde açılır. Bu tercihi istediğiniz zaman Ayarlar bölümünden değiştirebilirsiniz.',
    dhNoteNative:
      'Onayladığınızda macOS sistem ayarlarına Folio varsayılan PDF işleyicisi olarak kaydedilir.',
    dhNoteBrowser:
      'Tarayıcı önizlemesinde bu izin tercihinizi kaydeder ve File Handling API desteğini etkinleştirir. Finder’da sistem geneli çift tıklama için macOS paket yapılandırması (Info.plist / Tauri) projeye dahil edilmiştir.',
    dhActive: 'İzin tercihiniz aktif',
    dhLater: 'Şimdi Değil',
    dhAllow: "Folio'yu Varsayılan Yap",
    dhSaving: 'Kaydediliyor...',
    dhFeedbackOs: 'Folio varsayılan PDF açıcı olarak ayarlandı. Artık PDF dosyalarına çift tıkladığınızda Folio ile açılır.',
    dhFeedbackPwa: 'Folio tercihiniz kaydedildi. Uygulamayı masaüstüne kurduğunuzda çift tıklanan PDF dosyaları Folio ile açılır.',
    dhFeedbackBrowser: 'Tercihiniz kaydedildi. Finder çift tıklama ilişkilendirmesi macOS masaüstü paketinde otomatik etkinleşir.',
    dhFeedbackLater: 'Varsayılan PDF açıcı seçimi şimdilik ertelendi.',

    createTitle: 'Yeni PDF Oluştur',
    createBlank: 'Boş PDF',
    createFromText: 'Metinden',
    createFromImages: 'Görsellerden',
    docName: 'Belge Adı',
    docNamePlaceholder: 'Örn. Teklif_Belgesi',
    authorOptional: 'Yazar (İsteğe bağlı)',
    authorFromProfile: 'Profilinizden alınır',
    pageSize: 'Boyut',
    orientation: 'Yön',
    portrait: 'Dikey',
    landscape: 'Yatay',
    pagesLabel: 'Sayfa',
    textContent: 'Metin İçeriği',
    undo: 'Geri Al',
    spellOn: 'Yazım Açık',
    spellOff: 'Yazım Kapalı',
    aiOn: 'AI Açık',
    aiOff: 'AI Kapalı',
    textPlaceholder: 'PDF olarak kaydetmek istediğiniz metni yazın veya aşağıdan yapay zekaya yazdırın...',
    aiSuggestLoading: 'Yazı önerisi hazırlanıyor...',
    aiSuggestionLabel: 'Öneri:',
    aiAddTab: 'Ekle (Tab)',
    spellNoIssues: 'Yazım yanlışı bulunmadı',
    spellReady: 'Yazım denetimi hazır',
    spellCount: '{count} yazım önerisi',
    aiCheckBtn: 'AI Denetle',
    fixAll: 'Tümünü Düzelt',
    aiWriteHeading: 'Yapay Zeka ile Yazdır / Düzenle',
    aiPromptPlaceholder: 'Ne yazmamı istersiniz? (örn. Kısa bir teklif ön yazısı yaz)',
    aiWriteBtn: 'Yazdır',
    modeDraft: 'Taslak Yaz',
    modeFormal: 'Resmileştir',
    modeSummarize: 'Özetle',
    modeExpand: 'Genişlet',
    modeSimplify: 'Sadeleştir',
    modeRewrite: 'Yeniden Yaz',
    imagesPrompt: 'Bir veya daha fazla PNG / JPG görseli seçin',
    imagesSelected: '{count} görsel seçildi',
    createAndOpen: 'Oluştur ve Aç',
    creating: 'Oluşturuluyor...',
    close: 'Kapat',

    aiPanelTitle: 'Yapay Zeka ve Yazım',
    aiAssistantLabel: 'Yapay Zeka Asistanı',
    spellCheckLabel: 'Yazım Denetimi',
    aiDisabledDesc:
      'Yapay zeka yazı asistanı şu anda kapalı. Yazarken öneri almak veya metin yazdırmak için istediğiniz zaman yeniden açabilirsiniz.',
    aiEnableBtn: 'Yapay Zekayı Etkinleştir',
    aiSourceSelected: 'Kaynak: Seçili metin / not kutusu',
    aiSourcePage: 'Kaynak: Sayfa {page} metni',
    aiPromptPanelPlaceholder: 'Örn. Müşteri toplantısı sonrası kısa bir teşekkür ve aksiyon özeti yaz...',
    aiExtraPlaceholder: 'Ek yönerge (isteğe bağlı)...',
    aiPreparing: 'Hazırlanıyor...',
    aiApply: 'Uygula',
    aiResultHeading: 'Oluşturulan Metin',
    aiAddToPage: 'Sayfaya Ekle',
    aiCopy: 'Kopyala',
    aiCopied: 'Kopyalandı',
    aiReplaceSelected: 'Seçili Kutuyu Değiştir',
    aiFindings: '{count} bulgu',
    aiChecking: 'Denetleniyor...',
    aiCheckSelected: 'Seçili Kutuyu AI Denetle',
    aiCheckPage: "Sayfa {page}'i AI Denetle",
    aiNoText: 'Denetlenecek metin bulunamadı.',
    aiNoErrorsDeep: 'Yazım veya dilbilgisi hatası bulunmadı.',
    aiNoErrorsFast: 'Hızlı denetimde hata bulunmadı.',
    fix: 'Düzelt',

    toastAiOn: 'Yapay zeka asistanı etkinleştirildi.',
    toastAiOff: 'Yapay zeka asistanı kapatıldı.',
    toastSpellOn: 'Yazım yanlışı düzeltici açıldı.',
    toastSpellOff: 'Yazım yanlışı düzeltici kapatıldı.',
    toastProfileSaved: 'Kullanıcı bilgileri kaydedildi.',
    toastHistoryCleared: 'Son açılan belgeler temizlendi.',
    toastAiInserted: 'Yapay zeka metni sayfaya eklendi.',
    toastCreated: '{name} oluşturuldu.',
  },

  en: {
    appSubtitle: 'Professional PDF Studio',
    navHome: 'Documents',
    navEditor: 'Edit',
    navTools: 'Tools',
    navOrganize: 'Pages',
    navCombine: 'Combine',
    navCompare: 'Compare',
    searchTools: 'Search tools',
    openPdf: 'Open PDF',
    userInfo: 'User info',
    themeLight: 'Light theme',
    themeDark: 'Dark theme',
    settings: 'Settings',
    savePdf: 'Save PDF',
    newPdf: 'New PDF',

    heroWelcome: 'Welcome, {name}.',
    heroTitle: 'Edit, sign, and manage PDFs with desktop precision.',
    heroSubtitle:
      'PDF viewing, text and image editing, AcroForms, permanent redaction, merging, comparison, and preflight checks — all processed locally on your device.',
    createNewPdf: 'Create New PDF',
    editMyInfo: 'Edit My Name',
    myInfo: 'User Info',
    dropTitle: 'Drop a PDF or image',
    dropSubtitle: 'Your files stay on your device and are never uploaded.',
    quickWorkflows: 'Quick Workflows',
    wfOrganizeTitle: 'Organize Pages',
    wfOrganizeDesc: 'Reorder, rotate, duplicate, split, and extract.',
    wfFillSignTitle: 'Fill & Sign',
    wfFillSignDesc: 'Draw or type your signature and place it anywhere.',
    wfCombineTitle: 'Combine Files',
    wfCombineDesc: 'Merge multiple PDFs and images into one document.',
    wfCompareTitle: 'Compare Files',
    wfCompareDesc: 'Spot text differences between two versions.',
    templatesHeading: 'Start from Blank Templates',
    templatesWithProfile: 'Your saved name is automatically filled into templates ({name}).',
    templatesWithoutProfile: 'Enter your name in User Info to auto-fill templates and author fields.',
    browseAllTools: 'Browse all tools',
    openTemplate: 'Open Template',
    tplReportTitle: 'General Report Template',
    tplReportSub: '2 pages · Summary, table slots, and approval block',
    tplContractTitle: 'Service Agreement Template',
    tplContractSub: '2 pages · Party fields, clauses, and signature block',
    tplFormTitle: 'Application & Approval Form',
    tplFormSub: '1 page · Ready for Fill & Sign / AcroForm',
    recentsHeading: 'Recent Documents',
    recentsEmpty:
      'No documents opened yet. Files you open from your computer or create here will appear in this list.',
    colFileName: 'File Name',
    colAuthor: 'Author',
    colPages: 'Pages',
    colSize: 'Size',
    colDate: 'Date',

    noDocOpen: 'No document open. Create a new PDF or open one from your computer.',
    openTemplateBtn: 'Open Template',
    tabPages: 'Pages',
    tabBookmarks: 'Marks',
    tabComments: 'Notes',
    tabAttachments: 'Files',

    ribbonSign: 'Sign',
    ribbonForms: 'Forms',
    ribbonAiTooltip: 'AI & Proofreading',

    settingsLanguage: 'App Language',
    settingsAiLabel: 'AI Writing Assistant',
    settingsAiDesc: 'Offers inline suggestions, drafts text, and rewrites content.',
    settingsSpellLabel: 'Spell Checker',
    settingsSpellDesc: 'Word-style wavy red underlines with one-click fixes.',
    settingsTheme: 'Appearance Theme',
    settingsThemeLight: 'Light',
    settingsThemeDark: 'Dark',
    settingsViewMode: 'Page View',
    viewContinuous: 'Continuous',
    viewSingle: 'Single',
    viewTwoPage: 'Two-Page',
    settingsMeasureUnit: 'Measurement Unit',
    unitMm: 'Millimeters (mm)',
    unitCm: 'Centimeters (cm)',
    unitIn: 'Inches (in)',
    unitPt: 'Points (pt)',
    settingsDefaultHandler: 'Default PDF Viewer',
    handlerGranted: 'Default PDF viewer permission granted',
    handlerDismissed: 'Postponed for now',
    handlerUnset: 'Not configured yet',
    manage: 'Manage',
    settingsProfileTitle: 'User Info',
    settingsProfileEmpty: 'No name set yet',
    edit: 'Edit',
    settingsShortcuts: 'Keyboard Shortcuts',
    settingsRecentsSummary: '{recents} recent files · {sigs} saved signatures',
    clearHistory: 'Clear History',
    settingsLocalNote: 'Your preferences are stored locally on your device.',

    profileTitle: 'User Info',
    profileDesc:
      'Your name is stored only on this device and automatically used as the author in new PDFs, templates, signatures, and comments.',
    profileFullName: 'Full Name',
    profileFullNamePlaceholder: 'Your full name',
    clear: 'Clear',
    cancel: 'Cancel',
    saveInfo: 'Save Info',

    dhTitle: 'Make Folio your default PDF viewer?',
    dhSubtitle: 'macOS file association permission',
    dhBody:
      'When allowed, double-clicking any .pdf file opens it directly in Folio. You can change this anytime in Settings.',
    dhNoteNative:
      'Confirming registers Folio as your default PDF handler in macOS system settings.',
    dhNoteBrowser:
      'In browser preview, this saves your preference and enables the File Handling API. Full Finder double-click support is included in the macOS packaging config (Info.plist / Tauri).',
    dhActive: 'Permission preference is active',
    dhLater: 'Not Now',
    dhAllow: 'Set as Default',
    dhSaving: 'Saving...',
    dhFeedbackOs: 'Folio is now your default PDF viewer. Double-clicked PDFs will open in Folio.',
    dhFeedbackPwa: 'Preference saved. Installed desktop builds will open double-clicked PDFs in Folio.',
    dhFeedbackBrowser: 'Preference saved. System-wide Finder association activates in the macOS desktop package.',
    dhFeedbackLater: 'Default PDF viewer setup postponed.',

    createTitle: 'Create New PDF',
    createBlank: 'Blank PDF',
    createFromText: 'From Text',
    createFromImages: 'From Images',
    docName: 'Document Name',
    docNamePlaceholder: 'e.g. Project_Proposal',
    authorOptional: 'Author (Optional)',
    authorFromProfile: 'Taken from profile',
    pageSize: 'Size',
    orientation: 'Orientation',
    portrait: 'Portrait',
    landscape: 'Landscape',
    pagesLabel: 'Pages',
    textContent: 'Text Content',
    undo: 'Undo',
    spellOn: 'Spell On',
    spellOff: 'Spell Off',
    aiOn: 'AI On',
    aiOff: 'AI Off',
    textPlaceholder: 'Type text to save as PDF or ask the AI assistant below...',
    aiSuggestLoading: 'Generating suggestion...',
    aiSuggestionLabel: 'Suggestion:',
    aiAddTab: 'Insert (Tab)',
    spellNoIssues: 'No spelling issues found',
    spellReady: 'Spell check ready',
    spellCount: '{count} suggestions',
    aiCheckBtn: 'AI Check',
    fixAll: 'Fix All',
    aiWriteHeading: 'Write / Edit with AI',
    aiPromptPlaceholder: 'What should I write? (e.g. A concise proposal cover note)',
    aiWriteBtn: 'Generate',
    modeDraft: 'Draft',
    modeFormal: 'Formalize',
    modeSummarize: 'Summarize',
    modeExpand: 'Expand',
    modeSimplify: 'Simplify',
    modeRewrite: 'Rewrite',
    imagesPrompt: 'Select one or more PNG / JPG images',
    imagesSelected: '{count} images selected',
    createAndOpen: 'Create & Open',
    creating: 'Creating...',
    close: 'Close',

    aiPanelTitle: 'AI & Proofreading',
    aiAssistantLabel: 'AI Assistant',
    spellCheckLabel: 'Spell Check',
    aiDisabledDesc:
      'The AI writing assistant is currently off. Turn it back on anytime for inline suggestions or drafting.',
    aiEnableBtn: 'Enable AI Assistant',
    aiSourceSelected: 'Source: Selected text / note box',
    aiSourcePage: 'Source: Page {page} text',
    aiPromptPanelPlaceholder: 'e.g. Write a brief follow-up summary after a client call...',
    aiExtraPlaceholder: 'Extra instruction (optional)...',
    aiPreparing: 'Drafting...',
    aiApply: 'Apply',
    aiResultHeading: 'Generated Text',
    aiAddToPage: 'Add to Page',
    aiCopy: 'Copy',
    aiCopied: 'Copied',
    aiReplaceSelected: 'Replace Selected Box',
    aiFindings: '{count} findings',
    aiChecking: 'Checking...',
    aiCheckSelected: 'AI Check Selected Box',
    aiCheckPage: 'AI Check Page {page}',
    aiNoText: 'No text found to check.',
    aiNoErrorsDeep: 'No spelling or grammar issues found.',
    aiNoErrorsFast: 'No issues in quick check.',
    fix: 'Fix',

    toastAiOn: 'AI assistant enabled.',
    toastAiOff: 'AI assistant turned off.',
    toastSpellOn: 'Spell checker enabled.',
    toastSpellOff: 'Spell checker turned off.',
    toastProfileSaved: 'User info saved.',
    toastHistoryCleared: 'Recent documents cleared.',
    toastAiInserted: 'AI text added to page.',
    toastCreated: '{name} created.',
  },

  es: {
    appSubtitle: 'Estudio PDF Profesional',
    navHome: 'Documentos',
    navEditor: 'Editar',
    navTools: 'Herramientas',
    navOrganize: 'Páginas',
    navCombine: 'Combinar',
    navCompare: 'Comparar',
    searchTools: 'Buscar herramientas',
    openPdf: 'Abrir PDF',
    userInfo: 'Información del usuario',
    themeLight: 'Tema claro',
    themeDark: 'Tema oscuro',
    settings: 'Ajustes',
    savePdf: 'Guardar PDF',
    newPdf: 'Nuevo PDF',

    heroWelcome: 'Bienvenido, {name}.',
    heroTitle: 'Edite, firme y gestione PDF con precisión de escritorio.',
    heroSubtitle:
      'Visualización, edición de texto e imágenes, formularios AcroForm, censura permanente, combinación, comparación y revisión previa — todo en su dispositivo.',
    createNewPdf: 'Crear nuevo PDF',
    editMyInfo: 'Editar mi nombre',
    myInfo: 'Mi información',
    dropTitle: 'Suelte un PDF o imagen',
    dropSubtitle: 'Sus archivos se procesan localmente y no se suben a ningún servidor.',
    quickWorkflows: 'Flujos rápidos',
    wfOrganizeTitle: 'Organizar páginas',
    wfOrganizeDesc: 'Reordene, rote, duplique, divida y extraiga.',
    wfFillSignTitle: 'Rellenar y firmar',
    wfFillSignDesc: 'Dibuje o escriba su firma y colóquela en el documento.',
    wfCombineTitle: 'Combinar archivos',
    wfCombineDesc: 'Una varios PDF e imágenes en un solo documento.',
    wfCompareTitle: 'Comparar archivos',
    wfCompareDesc: 'Detecte diferencias de texto entre dos versiones.',
    templatesHeading: 'Empezar con plantillas',
    templatesWithProfile: 'Su nombre guardado se inserta automáticamente ({name}).',
    templatesWithoutProfile: 'Ingrese su nombre en Información del usuario para autocompletar plantillas.',
    browseAllTools: 'Ver todas las herramientas',
    openTemplate: 'Abrir plantilla',
    tplReportTitle: 'Plantilla de informe general',
    tplReportSub: '2 páginas · Resumen, tabla y bloque de aprobación',
    tplContractTitle: 'Plantilla de contrato de servicios',
    tplContractSub: '2 páginas · Partes, cláusulas y firmas',
    tplFormTitle: 'Formulario de solicitud y aprobación',
    tplFormSub: '1 página · Listo para Rellenar y firmar / AcroForm',
    recentsHeading: 'Documentos recientes',
    recentsEmpty: 'Aún no hay documentos abiertos. Los archivos que abra o cree aparecerán aquí.',
    colFileName: 'Nombre',
    colAuthor: 'Autor',
    colPages: 'Páginas',
    colSize: 'Tamaño',
    colDate: 'Fecha',

    noDocOpen: 'No hay ningún documento abierto. Cree un PDF nuevo o abra uno.',
    openTemplateBtn: 'Abrir plantilla',
    tabPages: 'Páginas',
    tabBookmarks: 'Marcas',
    tabComments: 'Notas',
    tabAttachments: 'Adjuntos',

    ribbonSign: 'Firmar',
    ribbonForms: 'Formularios',
    ribbonAiTooltip: 'IA y ortografía',

    settingsLanguage: 'Idioma de la aplicación',
    settingsAiLabel: 'Asistente de escritura IA',
    settingsAiDesc: 'Sugiere continuaciones, redacta y mejora textos.',
    settingsSpellLabel: 'Corrector ortográfico',
    settingsSpellDesc: 'Subrayado rojo ondulado estilo Word con corrección en un clic.',
    settingsTheme: 'Tema visual',
    settingsThemeLight: 'Claro',
    settingsThemeDark: 'Oscuro',
    settingsViewMode: 'Vista de página',
    viewContinuous: 'Continua',
    viewSingle: 'Una página',
    viewTwoPage: 'Doble página',
    settingsMeasureUnit: 'Unidad de medida',
    unitMm: 'Milímetros (mm)',
    unitCm: 'Centímetros (cm)',
    unitIn: 'Pulgadas (in)',
    unitPt: 'Puntos (pt)',
    settingsDefaultHandler: 'Lector de PDF predeterminado',
    handlerGranted: 'Permiso concedido',
    handlerDismissed: 'Pospuesto por ahora',
    handlerUnset: 'Sin configurar',
    manage: 'Gestionar',
    settingsProfileTitle: 'Información del usuario',
    settingsProfileEmpty: 'Sin nombre configurado',
    edit: 'Editar',
    settingsShortcuts: 'Atajos de teclado',
    settingsRecentsSummary: '{recents} recientes · {sigs} firmas guardadas',
    clearHistory: 'Limpiar historial',
    settingsLocalNote: 'Sus preferencias se guardan localmente en su dispositivo.',

    profileTitle: 'Información del usuario',
    profileDesc:
      'Su nombre se guarda únicamente en este dispositivo y se usa como autor en nuevos PDF, plantillas, firmas y comentarios.',
    profileFullName: 'Nombre completo',
    profileFullNamePlaceholder: 'Su nombre completo',
    clear: 'Limpiar',
    cancel: 'Cancelar',
    saveInfo: 'Guardar',

    dhTitle: '¿Usar Folio como lector de PDF predeterminado?',
    dhSubtitle: 'Permiso de asociación en macOS',
    dhBody:
      'Al permitirlo, al hacer doble clic en cualquier archivo .pdf se abrirá directamente en Folio. Puede cambiarlo en Ajustes.',
    dhNoteNative: 'Al confirmar, Folio se registrará como gestor de PDF predeterminado en macOS.',
    dhNoteBrowser:
      'En el navegador se guarda su preferencia y se activa File Handling API. El soporte completo de Finder se incluye en el paquete macOS.',
    dhActive: 'Preferencia activa',
    dhLater: 'Ahora no',
    dhAllow: 'Establecer predeterminado',
    dhSaving: 'Guardando...',
    dhFeedbackOs: 'Folio es ahora su lector de PDF predeterminado.',
    dhFeedbackPwa: 'Preferencia guardada para la app instalada.',
    dhFeedbackBrowser: 'Preferencia guardada para el paquete de escritorio macOS.',
    dhFeedbackLater: 'Configuración pospuesta.',

    createTitle: 'Crear nuevo PDF',
    createBlank: 'PDF en blanco',
    createFromText: 'Desde texto',
    createFromImages: 'Desde imágenes',
    docName: 'Nombre del documento',
    docNamePlaceholder: 'ej. Propuesta_Proyecto',
    authorOptional: 'Autor (opcional)',
    authorFromProfile: 'Del perfil',
    pageSize: 'Tamaño',
    orientation: 'Orientación',
    portrait: 'Vertical',
    landscape: 'Horizontal',
    pagesLabel: 'Páginas',
    textContent: 'Contenido',
    undo: 'Deshacer',
    spellOn: 'Ortografía sí',
    spellOff: 'Ortografía no',
    aiOn: 'IA activa',
    aiOff: 'IA inactiva',
    textPlaceholder: 'Escriba el texto para convertirlo en PDF o use el asistente IA...',
    aiSuggestLoading: 'Generando sugerencia...',
    aiSuggestionLabel: 'Sugerencia:',
    aiAddTab: 'Añadir (Tab)',
    spellNoIssues: 'Sin errores ortográficos',
    spellReady: 'Corrector listo',
    spellCount: '{count} sugerencias',
    aiCheckBtn: 'Revisar con IA',
    fixAll: 'Corregir todo',
    aiWriteHeading: 'Escribir / editar con IA',
    aiPromptPlaceholder: '¿Qué desea escribir? (ej. Carta breve de presentación)',
    aiWriteBtn: 'Generar',
    modeDraft: 'Redactar',
    modeFormal: 'Formalizar',
    modeSummarize: 'Resumir',
    modeExpand: 'Ampliar',
    modeSimplify: 'Simplificar',
    modeRewrite: 'Reescribir',
    imagesPrompt: 'Seleccione una o más imágenes PNG / JPG',
    imagesSelected: '{count} imágenes seleccionadas',
    createAndOpen: 'Crear y abrir',
    creating: 'Creando...',
    close: 'Cerrar',

    aiPanelTitle: 'IA y ortografía',
    aiAssistantLabel: 'Asistente IA',
    spellCheckLabel: 'Corrector ortográfico',
    aiDisabledDesc: 'El asistente de IA está desactivado. Puede activarlo cuando lo necesite.',
    aiEnableBtn: 'Activar IA',
    aiSourceSelected: 'Fuente: Cuadro de texto seleccionado',
    aiSourcePage: 'Fuente: Texto de la página {page}',
    aiPromptPanelPlaceholder: 'ej. Redacta un resumen breve tras la reunión...',
    aiExtraPlaceholder: 'Instrucción adicional (opcional)...',
    aiPreparing: 'Preparando...',
    aiApply: 'Aplicar',
    aiResultHeading: 'Texto generado',
    aiAddToPage: 'Añadir a página',
    aiCopy: 'Copiar',
    aiCopied: 'Copiado',
    aiReplaceSelected: 'Reemplazar selección',
    aiFindings: '{count} hallazgos',
    aiChecking: 'Revisando...',
    aiCheckSelected: 'Revisar selección con IA',
    aiCheckPage: 'Revisar pág. {page} con IA',
    aiNoText: 'No hay texto para revisar.',
    aiNoErrorsDeep: 'No se encontraron errores.',
    aiNoErrorsFast: 'Sin errores en revisión rápida.',
    fix: 'Corregir',

    toastAiOn: 'Asistente IA activado.',
    toastAiOff: 'Asistente IA desactivado.',
    toastSpellOn: 'Corrector ortográfico activado.',
    toastSpellOff: 'Corrector ortográfico desactivado.',
    toastProfileSaved: 'Información guardada.',
    toastHistoryCleared: 'Historial borrado.',
    toastAiInserted: 'Texto IA añadido a la página.',
    toastCreated: '{name} creado.',
  },

  fr: {
    appSubtitle: 'Studio PDF Professionnel',
    navHome: 'Documents',
    navEditor: 'Modifier',
    navTools: 'Outils',
    navOrganize: 'Pages',
    navCombine: 'Fusionner',
    navCompare: 'Comparer',
    searchTools: 'Rechercher',
    openPdf: 'Ouvrir PDF',
    userInfo: 'Profil utilisateur',
    themeLight: 'Thème clair',
    themeDark: 'Thème sombre',
    settings: 'Réglages',
    savePdf: 'Enregistrer',
    newPdf: 'Nouveau PDF',

    heroWelcome: 'Bienvenue, {name}.',
    heroTitle: 'Modifiez, signez et gérez vos PDF avec précision.',
    heroSubtitle:
      'Lecture, édition de texte et d’images, formulaires AcroForm, biffure définitive, fusion, comparaison et contrôle prépresse — localement sur votre appareil.',
    createNewPdf: 'Créer un PDF',
    editMyInfo: 'Modifier mon nom',
    myInfo: 'Mon profil',
    dropTitle: 'Déposez un PDF ou une image',
    dropSubtitle: 'Vos fichiers restent sur votre appareil et ne sont jamais envoyés.',
    quickWorkflows: 'Actions rapides',
    wfOrganizeTitle: 'Organiser les pages',
    wfOrganizeDesc: 'Réorganiser, pivoter, dupliquer, scinder et extraire.',
    wfFillSignTitle: 'Remplir et signer',
    wfFillSignDesc: 'Dessinez ou tapez votre signature et placez-la.',
    wfCombineTitle: 'Fusionner des fichiers',
    wfCombineDesc: 'Regroupez plusieurs PDF et images en un seul document.',
    wfCompareTitle: 'Comparer des fichiers',
    wfCompareDesc: 'Repérez les différences de texte entre deux versions.',
    templatesHeading: 'Partir d’un modèle',
    templatesWithProfile: 'Votre nom est renseigné automatiquement ({name}).',
    templatesWithoutProfile: 'Ajoutez votre nom dans Profil utilisateur pour préremplir les modèles.',
    browseAllTools: 'Voir tous les outils',
    openTemplate: 'Ouvrir',
    tplReportTitle: 'Modèle de rapport général',
    tplReportSub: '2 pages · Résumé, tableau et bloc d’approbation',
    tplContractTitle: 'Modèle de contrat de service',
    tplContractSub: '2 pages · Parties, clauses et signatures',
    tplFormTitle: 'Formulaire de demande et validation',
    tplFormSub: '1 page · Prêt pour Remplir et signer / AcroForm',
    recentsHeading: 'Documents récents',
    recentsEmpty: 'Aucun document ouvert pour l’instant. Vos fichiers ouverts ou créés apparaîtront ici.',
    colFileName: 'Nom',
    colAuthor: 'Auteur',
    colPages: 'Pages',
    colSize: 'Taille',
    colDate: 'Date',

    noDocOpen: 'Aucun document ouvert. Créez un PDF ou ouvrez un fichier.',
    openTemplateBtn: 'Ouvrir un modèle',
    tabPages: 'Pages',
    tabBookmarks: 'Signets',
    tabComments: 'Notes',
    tabAttachments: 'Fichiers',

    ribbonSign: 'Signer',
    ribbonForms: 'Formulaires',
    ribbonAiTooltip: 'IA et orthographe',

    settingsLanguage: 'Langue de l’application',
    settingsAiLabel: 'Assistant d’écriture IA',
    settingsAiDesc: 'Propose des suites, rédige et reformule vos textes.',
    settingsSpellLabel: 'Correcteur orthographique',
    settingsSpellDesc: 'Soulignement rouge ondulé façon Word et correction en un clic.',
    settingsTheme: 'Thème d’apparence',
    settingsThemeLight: 'Clair',
    settingsThemeDark: 'Sombre',
    settingsViewMode: 'Affichage',
    viewContinuous: 'Continu',
    viewSingle: 'Simple',
    viewTwoPage: 'Double page',
    settingsMeasureUnit: 'Unité de mesure',
    unitMm: 'Millimètres (mm)',
    unitCm: 'Centimètres (cm)',
    unitIn: 'Pouces (in)',
    unitPt: 'Points (pt)',
    settingsDefaultHandler: 'Lecteur PDF par défaut',
    handlerGranted: 'Autorisation accordée',
    handlerDismissed: 'Reporté',
    handlerUnset: 'Non configuré',
    manage: 'Gérer',
    settingsProfileTitle: 'Profil utilisateur',
    settingsProfileEmpty: 'Aucun nom enregistré',
    edit: 'Modifier',
    settingsShortcuts: 'Raccourcis clavier',
    settingsRecentsSummary: '{recents} récents · {sigs} signatures enregistrées',
    clearHistory: 'Effacer',
    settingsLocalNote: 'Vos réglages sont enregistrés localement sur votre appareil.',

    profileTitle: 'Profil utilisateur',
    profileDesc:
      'Votre nom est stocké uniquement sur cet appareil et utilisé comme auteur dans vos PDF, modèles, signatures et notes.',
    profileFullName: 'Nom complet',
    profileFullNamePlaceholder: 'Votre nom complet',
    clear: 'Effacer',
    cancel: 'Annuler',
    saveInfo: 'Enregistrer',

    dhTitle: 'Définir Folio comme lecteur PDF par défaut ?',
    dhSubtitle: 'Autorisation d’association macOS',
    dhBody:
      'Une fois autorisé, chaque fichier .pdf s’ouvrira directement dans Folio au double-clic. Modifiable à tout moment dans les Réglages.',
    dhNoteNative: 'En confirmant, Folio sera enregistré comme lecteur PDF par défaut sur macOS.',
    dhNoteBrowser:
      'Dans le navigateur, votre préférence est enregistrée avec File Handling API. L’association Finder complète est incluse dans le package macOS.',
    dhActive: 'Préférence active',
    dhLater: 'Plus tard',
    dhAllow: 'Définir par défaut',
    dhSaving: 'Enregistrement...',
    dhFeedbackOs: 'Folio est désormais votre lecteur PDF par défaut.',
    dhFeedbackPwa: 'Préférence enregistrée pour l’application installée.',
    dhFeedbackBrowser: 'Préférence enregistrée pour le package macOS.',
    dhFeedbackLater: 'Configuration reportée.',

    createTitle: 'Créer un nouveau PDF',
    createBlank: 'PDF vierge',
    createFromText: 'Depuis du texte',
    createFromImages: 'Depuis des images',
    docName: 'Nom du document',
    docNamePlaceholder: 'ex. Proposition_Projet',
    authorOptional: 'Auteur (facultatif)',
    authorFromProfile: 'Depuis le profil',
    pageSize: 'Format',
    orientation: 'Orientation',
    portrait: 'Portrait',
    landscape: 'Paysage',
    pagesLabel: 'Pages',
    textContent: 'Contenu texte',
    undo: 'Annuler',
    spellOn: 'Orthographe on',
    spellOff: 'Orthographe off',
    aiOn: 'IA active',
    aiOff: 'IA coupée',
    textPlaceholder: 'Saisissez votre texte ou demandez à l’assistant IA ci-dessous...',
    aiSuggestLoading: 'Suggestion en cours...',
    aiSuggestionLabel: 'Suggestion :',
    aiAddTab: 'Insérer (Tab)',
    spellNoIssues: 'Aucune faute détectée',
    spellReady: 'Correcteur prêt',
    spellCount: '{count} suggestions',
    aiCheckBtn: 'Vérifier (IA)',
    fixAll: 'Tout corriger',
    aiWriteHeading: 'Rédiger / modifier avec l’IA',
    aiPromptPlaceholder: 'Que voulez-vous écrire ? (ex. Courte lettre de proposition)',
    aiWriteBtn: 'Générer',
    modeDraft: 'Rédiger',
    modeFormal: 'Formaliser',
    modeSummarize: 'Résumer',
    modeExpand: 'Développer',
    modeSimplify: 'Simplifier',
    modeRewrite: 'Reformuler',
    imagesPrompt: 'Sélectionnez une ou plusieurs images PNG / JPG',
    imagesSelected: '{count} images sélectionnées',
    createAndOpen: 'Créer et ouvrir',
    creating: 'Création...',
    close: 'Fermer',

    aiPanelTitle: 'IA et orthographe',
    aiAssistantLabel: 'Assistant IA',
    spellCheckLabel: 'Correcteur orthographique',
    aiDisabledDesc: 'L’assistant IA est désactivé. Vous pouvez le réactiver à tout moment.',
    aiEnableBtn: 'Activer l’IA',
    aiSourceSelected: 'Source : Zone de texte sélectionnée',
    aiSourcePage: 'Source : Texte de la page {page}',
    aiPromptPanelPlaceholder: 'ex. Rédige un bref compte rendu après réunion...',
    aiExtraPlaceholder: 'Consigne supplémentaire (facultatif)...',
    aiPreparing: 'Rédaction...',
    aiApply: 'Appliquer',
    aiResultHeading: 'Texte généré',
    aiAddToPage: 'Ajouter à la page',
    aiCopy: 'Copier',
    aiCopied: 'Copié',
    aiReplaceSelected: 'Remplacer la sélection',
    aiFindings: '{count} résultats',
    aiChecking: 'Vérification...',
    aiCheckSelected: 'Vérifier la sélection (IA)',
    aiCheckPage: 'Vérifier la page {page} (IA)',
    aiNoText: 'Aucun texte à vérifier.',
    aiNoErrorsDeep: 'Aucune erreur détectée.',
    aiNoErrorsFast: 'Aucune erreur lors de la vérification rapide.',
    fix: 'Corriger',

    toastAiOn: 'Assistant IA activé.',
    toastAiOff: 'Assistant IA désactivé.',
    toastSpellOn: 'Correcteur orthographique activé.',
    toastSpellOff: 'Correcteur orthographique désactivé.',
    toastProfileSaved: 'Profil enregistré.',
    toastHistoryCleared: 'Historique effacé.',
    toastAiInserted: 'Texte IA ajouté à la page.',
    toastCreated: '{name} créé.',
  },
};

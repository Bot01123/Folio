import type { AppLanguage } from '../types/pdf';

export interface PanelTranslationBundle {
  // ToolRibbon
  rbLeftPanel: string;
  rbLeftPanelAria: string;
  rbUndo: string;
  rbRedo: string;
  rbToolbarAria: string;
  rbSelect: string;
  rbHand: string;
  rbText: string;
  rbLink: string;
  rbImage: string;
  rbHighlight: string;
  rbUnderline: string;
  rbStrikeout: string;
  rbNote: string;
  rbDraw: string;
  rbRect: string;
  rbEllipse: string;
  rbArrow: string;
  rbStamp: string;
  rbMeasure: string;
  rbRedact: string;
  rbSearch: string;
  rbSearchAria: string;
  rbPrint: string;
  rbInspector: string;
  rbInspectorAria: string;

  // LeftSidebar & OrganizeView
  sbAria: string;
  sbGotoPage: string;
  sbRotatePage: string;
  sbDeletePage: string;
  sbDeleteBm: string;
  sbPageShort: string;
  sbPageKind: string;
  sbReopen: string;
  sbMarkResolved: string;
  sbDeleteAnnot: string;
  sbMarkFallback: string;
  sbDownloadFile: string;
  sbRemoveFile: string;
  orgMoveLeft: string;
  orgMoveRight: string;
  orgRotateLeft: string;
  orgRotateRight: string;
  orgDuplicate: string;
  orgDelete: string;

  // PdfViewport
  vpHudAria: string;
  vpMatches: string;
  vpLinkArea: string;
  vpOptA: string;
  vpOptB: string;
  vpOptC: string;
  vpRadioOpt: string;
  vpListOpt: string;
  vpSigField: string;
  vpDeleteMeasure: string;
  vpRedactedBadge: string;
  vpPageTextBox: string;
  vpOpenNote: string;
  vpNoteContent: string;
  vpAltSig: string;
  vpAltImg: string;
  vpDelete: string;
  vpPageN: string;
  vpLinkFallback: string;

  // RightToolPanel shell & properties
  rpDrawerAria: string;
  rpRailAria: string;
  rpColor: string;
  rpStrokeWidth: string;
  rpFontSize: string;
  rpStampPresets: string;
  rpCustomStampPh: string;
  rpPick: string;
  rpMeasureUnit: string;
  rpUnitMm: string;
  rpUnitCm: string;
  rpUnitIn: string;
  rpUnitPt: string;
  rpSelectedItem: string;
  rpDeleteItem: string;
  rpDelete: string;
  rpLinkUrl: string;
  rpLinkPage: string;
  rpWidth: string;
  stampApproved: string;
  stampRejected: string;
  stampDraft: string;
  stampConfidential: string;
  stampUrgent: string;
  stampReviewed: string;
  stampPaid: string;
  stampFinal: string;

  // RightToolPanel watermark / header-footer / bates / crop / background / metadata
  wmEnable: string;
  wmText: string;
  wmPosition: string;
  wmPosCenter: string;
  wmPosTop: string;
  wmPosBottom: string;
  wmPosTile: string;
  wmOpacity: string;
  wmAngle: string;
  wmRange: string;
  wmRangePh: string;
  hfEnable: string;
  hfVars: string;
  hfLeft: string;
  hfCenter: string;
  hfRight: string;
  hfFootLeft: string;
  hfFootCenter: string;
  hfFootRight: string;
  batesEnable: string;
  batesPreview: string;
  batesPrefix: string;
  batesStart: string;
  batesDigits: string;
  batesPos: string;
  batesBR: string;
  batesBL: string;
  batesTR: string;
  batesTL: string;
  cropHint: string;
  cropTop: string;
  cropRight: string;
  cropBottom: string;
  cropLeft: string;
  cropReset: string;
  bgEnable: string;
  bgTint: string;
  bgOpacity: string;
  metaTitle: string;
  metaAuthor: string;
  metaSubject: string;
  metaKeywords: string;
  metaLanguage: string;
  metaCreator: string;
  metaPages: string;
  metaSize: string;
  metaDimensions: string;

  // RightToolPanel fill-sign / forms / redact / optimize / preflight / actions
  fsQuickTools: string;
  fsText: string;
  fsCheck: string;
  fsCross: string;
  fsDot: string;
  fsDate: string;
  fsSavedSigs: string;
  fsNewSig: string;
  fsCreateFirst: string;
  fsDeleteSig: string;
  fsPlaceHint: string;
  formDesignMode: string;
  formFillMode: string;
  formAddField: string;
  formText: string;
  formCheckbox: string;
  formRadio: string;
  formDropdown: string;
  formSignature: string;
  formFieldProps: string;
  formFieldId: string;
  formLabel: string;
  formOptions: string;
  formExportJson: string;
  formImportJson: string;
  redactDesc: string;
  redactSelectTool: string;
  redactPending: string;
  redactApplying: string;
  redactApply: string;
  optCurrentSize: string;
  optPrint: string;
  optBalanced: string;
  optWeb: string;
  optQuality: string;
  optGrayscale: string;
  optBusy: string;
  optBtn: string;
  optNew: string;
  optSaved: string;
  optCompact: string;
  pfGoFix: string;
  pfFlatten: string;
  pfGrayscale: string;
  actDesc: string;
  actRun: string;

  // Runtime labels
  rtTauri: string;
  rtElectron: string;
  rtPwa: string;
  rtWeb: string;

  // App toasts
  toastOpenFail: string;
  toastOpenedWith: string;
  toastNeedPdf: string;
  toastImageAdded: string;
  toastMerged: string;
  toastPagesRotated: string;
  toastDeleteFail: string;
  toastPageDup: string;
  toastPageOrder: string;
  toastBlankInserted: string;
  toastSplitDone: string;
  toastPageRotated: string;
  toastPageDeleted: string;
  toastRedacted: string;
  toastSanitized: string;
  toastOptimized: string;
  toastFlattened: string;
  toastScanExported: string;
  toastFormImported: string;
  toastInvalidJson: string;
  toastActionDone: string;
  toastSigSaved: string;

  // Preflight / Accessibility issues
  pfCatAccess: string;
  pfCatMeta: string;
  pfCatPrint: string;
  pfCatSec: string;
  pfTitleMissing: string;
  pfTitleMissingDetail: string;
  pfTitleOk: string;
  pfLangMissing: string;
  pfLangMissingDetail: string;
  pfAuthorMissing: string;
  pfAuthorMissingDetail: string;
  pfLowText: string;
  pfLowTextDetail: string;
  pfTextOk: string;
  pfNoBookmarks: string;
  pfNoBookmarksDetail: string;
  pfMixedSizes: string;
  pfMixedSizesDetail: string;
  pfSizesOk: string;
  pfPendingRedact: string;
  pfPendingRedactDetail: string;
  pfAnnotsInfo: string;
  pfAnnotsInfoDetail: string;

  // Default Action Wizard pipelines
  pipeContractName: string;
  pipeContractDesc: string;
  pipeContractS1: string;
  pipeContractS2: string;
  pipeContractS3: string;
  pipePrintName: string;
  pipePrintDesc: string;
  pipePrintS1: string;
  pipePrintS2: string;
  pipeConfName: string;
  pipeConfDesc: string;
  pipeConfS1: string;
  pipeConfS2: string;
  pipeConfS3: string;
}

export const PANEL_A: Pick<Record<AppLanguage, PanelTranslationBundle>, 'tr' | 'en' | 'es' | 'fr'> = {
  tr: {
    rbLeftPanel: 'Sol panel',
    rbLeftPanelAria: 'Sol paneli aç/kapat',
    rbUndo: 'Geri al',
    rbRedo: 'İleri al',
    rbToolbarAria: 'PDF düzenleme araçları',
    rbSelect: 'Seç',
    rbHand: 'Kaydır',
    rbText: 'Metin',
    rbLink: 'Köprü',
    rbImage: 'Görsel ekle',
    rbHighlight: 'Vurgula',
    rbUnderline: 'Altı Çiz',
    rbStrikeout: 'Üstü Çiz',
    rbNote: 'Not',
    rbDraw: 'Çizim',
    rbRect: 'Kutu',
    rbEllipse: 'Daire',
    rbArrow: 'Ok',
    rbStamp: 'Damga',
    rbMeasure: 'Ölçüm',
    rbRedact: 'Sansür',
    rbSearch: 'Ara',
    rbSearchAria: 'Belge içinde ara',
    rbPrint: 'Yazdır',
    rbInspector: 'Araç denetçisi',
    rbInspectorAria: 'Sağ araç panelini aç/kapat',
    sbAria: 'Belge kenar çubuğu',
    sbGotoPage: '{n}. sayfaya git',
    sbRotatePage: '{n}. sayfayı 90 derece döndür',
    sbDeletePage: '{n}. sayfayı sil',
    sbDeleteBm: '{title} yer imini sil',
    sbPageShort: 's.{n}',
    sbPageKind: 'Sayfa {n} · {kind}',
    sbReopen: 'Yeniden aç',
    sbMarkResolved: 'Çözüldü olarak işaretle',
    sbDeleteAnnot: 'Açıklamayı sil',
    sbMarkFallback: 'İşaretleme',
    sbDownloadFile: '{name} indir',
    sbRemoveFile: '{name} kaldır',
    orgMoveLeft: '{n}. sayfayı sola taşı',
    orgMoveRight: '{n}. sayfayı sağa taşı',
    orgRotateLeft: '{n}. sayfayı sola döndür',
    orgRotateRight: '{n}. sayfayı sağa döndür',
    orgDuplicate: '{n}. sayfayı çoğalt',
    orgDelete: '{n}. sayfayı sil',
    vpHudAria: 'Sayfa ve yakınlaştırma kontrolleri',
    vpMatches: '{n} eşleşme',
    vpLinkArea: 'Bağlantı alanı',
    vpOptA: 'Seçenek A',
    vpOptB: 'Seçenek B',
    vpOptC: 'Seçenek C',
    vpRadioOpt: 'Seçenek',
    vpListOpt: 'Seçim Listesi',
    vpSigField: 'İmza Alanı',
    vpDeleteMeasure: 'Ölçümü sil',
    vpRedactedBadge: 'SANSÜR',
    vpPageTextBox: 'Sayfa metin kutusu',
    vpOpenNote: 'Yapışkan notu aç',
    vpNoteContent: 'Not içeriği',
    vpAltSig: 'Dijital imza',
    vpAltImg: 'Eklenen görsel',
    vpDelete: 'Sil',
    vpPageN: 'Sayfa {n}',
    vpLinkFallback: 'Bağlantı',
    rpDrawerAria: 'Araç ayar paneli',
    rpRailAria: 'Hızlı araç şeridi',
    rpColor: 'Renk',
    rpStrokeWidth: 'Çizgi Kalınlığı',
    rpFontSize: 'Yazı Boyutu',
    rpStampPresets: 'Damga Şablonları',
    rpCustomStampPh: 'Özel damga metni...',
    rpPick: 'Seç',
    rpMeasureUnit: 'Ölçüm Birimi',
    rpUnitMm: 'Milimetre (mm)',
    rpUnitCm: 'Santimetre (cm)',
    rpUnitIn: 'İnç (in)',
    rpUnitPt: 'Punto (pt)',
    rpSelectedItem: 'Seçili Öğe ({kind})',
    rpDeleteItem: 'Seçili öğeyi sil',
    rpDelete: 'Sil',
    rpLinkUrl: 'Web Bağlantısı (URL)',
    rpLinkPage: 'veya Sayfa İçi Hedef',
    rpWidth: 'Genişlik',
    stampApproved: 'ONAYLANDI',
    stampRejected: 'REDDEDİLDİ',
    stampDraft: 'TASLAK',
    stampConfidential: 'GİZLİ',
    stampUrgent: 'ACİL',
    stampReviewed: 'İNCELENDİ',
    stampPaid: 'ÖDENDİ',
    stampFinal: 'KESİN',
    wmEnable: 'Filigranı etkinleştir',
    wmText: 'Metin',
    wmPosition: 'Yerleşim',
    wmPosCenter: 'Ortala',
    wmPosTop: 'Üst Bölüm',
    wmPosBottom: 'Alt Bölüm',
    wmPosTile: 'Döşe (Tekrarlı)',
    wmOpacity: 'Opaklık',
    wmAngle: 'Açı',
    wmRange: 'Sayfa Aralığı (boş = tümü)',
    wmRangePh: 'örn. 1-2, 4',
    hfEnable: 'Üstbilgi ve altbilgiyi etkinleştir',
    hfVars: 'Değişkenler:',
    hfLeft: 'Üstbilgi Sol',
    hfCenter: 'Üstbilgi Orta',
    hfRight: 'Üstbilgi Sağ',
    hfFootLeft: 'Altbilgi Sol',
    hfFootCenter: 'Altbilgi Orta',
    hfFootRight: 'Altbilgi Sağ',
    batesEnable: 'Bates numaralandırmayı göster',
    batesPreview: 'Önizleme:',
    batesPrefix: 'Önek (Prefix)',
    batesStart: 'Başlangıç',
    batesDigits: 'Hane Sayısı',
    batesPos: 'Konum',
    batesBR: 'Sağ Alt',
    batesBL: 'Sol Alt',
    batesTR: 'Sağ Üst',
    batesTL: 'Sol Üst',
    cropHint: 'Kırmızı kesikli çerçeve canlı önizlemedir; PDF Kaydet sırasında CropBox olarak uygulanır.',
    cropTop: 'Üst (mm)',
    cropRight: 'Sağ (mm)',
    cropBottom: 'Alt (mm)',
    cropLeft: 'Sol (mm)',
    cropReset: 'Kırpmayı Sıfırla',
    bgEnable: 'Arka plan tonunu etkinleştir',
    bgTint: 'Ton {c}',
    bgOpacity: 'Yoğunluk',
    metaTitle: 'Başlık',
    metaAuthor: 'Yazar',
    metaSubject: 'Konu',
    metaKeywords: 'Anahtar Kelimeler (virgülle)',
    metaLanguage: 'Dil Kodu',
    metaCreator: 'Oluşturan',
    metaPages: 'Sayfa',
    metaSize: 'Boyut',
    metaDimensions: 'Ölçü',
    fsQuickTools: 'Hızlı Doldurma Araçları',
    fsText: 'Metin Yaz',
    fsCheck: 'Onay (✓)',
    fsCross: 'Çarpı (✕)',
    fsDot: 'Nokta (•)',
    fsDate: 'Bugünün Tarihi',
    fsSavedSigs: 'Kayıtlı İmzalarım',
    fsNewSig: 'Yeni İmza',
    fsCreateFirst: 'İlk İmzanızı Oluşturun',
    fsDeleteSig: '{label} imzasını sil',
    fsPlaceHint: 'İmzanızı seçtikten sonra sayfada istediğiniz yere tıklayarak yerleştirin.',
    formDesignMode: 'Tasarım Modu',
    formFillMode: 'Doldurma Modu',
    formAddField: 'Sayfaya AcroForm Alanı Ekle',
    formText: 'Metin Kutusu',
    formCheckbox: 'Onay Kutusu',
    formRadio: 'Radyo Düğmesi',
    formDropdown: 'Açılır Liste',
    formSignature: 'İmza Alanı',
    formFieldProps: 'Alan Özellikleri',
    formFieldId: 'Alan Kimliği',
    formLabel: 'Etiket',
    formOptions: 'Seçenekler (her satırda bir)',
    formExportJson: 'Form Verisini JSON İndir',
    formImportJson: 'JSON Verisi İçe Aktar',
    redactDesc: 'Hassas metin veya görsel alanların üzerini çizerek sansür işaretleri oluşturun. Uygulandığında içerik kalıcı olarak siyah katmana gömülür ve geri alınamaz.',
    redactSelectTool: 'Sansür Kutu Aracını Seç',
    redactPending: 'Bekleyen işaret',
    redactApplying: 'Uygulanıyor...',
    redactApply: 'Sansürleri Kalıcı Uygula',
    optCurrentSize: 'Mevcut boyut',
    optPrint: 'Baskı',
    optBalanced: 'Dengeli',
    optWeb: 'Web',
    optQuality: 'Görsel Kalitesi',
    optGrayscale: 'Gri tonlamaya çevir (ek tasarruf)',
    optBusy: 'Optimize ediliyor...',
    optBtn: 'Optimize Et ve İndir',
    optNew: 'Yeni',
    optSaved: '%{n} tasarruf',
    optCompact: 'zaten kompakt',
    pfGoFix: 'Düzeltmeye Git',
    pfFlatten: 'Tüm Katmanları Düzleştir (Flatten)',
    pfGrayscale: 'Gri Tonlama Baskı PDF İndir',
    actDesc: 'Tekrarlayan belge işlemlerini tek tıkla aktif belgeye uygulayın.',
    actRun: 'Akışı Çalıştır',
    rtTauri: 'macOS Masaüstü Uygulaması (Tauri)',
    rtElectron: 'macOS Masaüstü Uygulaması (Electron)',
    rtPwa: 'Desteklenen Tarayıcı / Masaüstü Uygulaması',
    rtWeb: 'Web Önizleme (macOS paketlemeye hazır)',
    toastOpenFail: '{name} açılamadı: {msg}',
    toastOpenedWith: '{name} Folio ile açıldı.',
    toastNeedPdf: 'Bu aracı kullanmak için önce bir PDF açın.',
    toastImageAdded: 'Görsel sayfaya eklendi.',
    toastMerged: '{name} birleştirildi ve açıldı.',
    toastPagesRotated: 'Sayfalar döndürüldü.',
    toastDeleteFail: 'Silinemedi',
    toastPageDup: 'Sayfa {n} çoğaltıldı.',
    toastPageOrder: 'Sayfa sırası güncellendi.',
    toastBlankInserted: 'Boş sayfa eklendi.',
    toastSplitDone: '{n} parçaya bölündü ve indirildi.',
    toastPageRotated: 'Sayfa {n} döndürüldü.',
    toastPageDeleted: 'Sayfa {n} silindi.',
    toastRedacted: 'Sansürler kalıcı olarak uygulandı ve alttaki katman temizlendi.',
    toastSanitized: 'Tüm gizli üstveriler belgeden temizlendi.',
    toastOptimized: 'Optimize edilmiş PDF indirildi.',
    toastFlattened: 'Belge katmanları düzleştirildi.',
    toastScanExported: 'İyileştirilmiş tarama PDF indirildi.',
    toastFormImported: 'Form verisi içe aktarıldı.',
    toastInvalidJson: 'Geçersiz JSON dosyası.',
    toastActionDone: '“{name}” akışı tamamlandı.',
    toastSigSaved: 'İmza kaydedildi. Sayfada tıklayarak yerleştirin.',
    pfCatAccess: 'Erişilebilirlik',
    pfCatMeta: 'Üstveri',
    pfCatPrint: 'Baskı Üretimi',
    pfCatSec: 'Güvenlik',
    pfTitleMissing: 'Belge başlığı eksik',
    pfTitleMissingDetail: 'Ekran okuyucular ve arama dizinleri için belge başlığı tanımlanmalı.',
    pfTitleOk: 'Belge başlığı tanımlı',
    pfLangMissing: 'Belge dili belirtilmemiş',
    pfLangMissingDetail: 'Sesli okuma motoru için dil kodu (örn. tr-TR) önerilir.',
    pfAuthorMissing: 'Yazar bilgisi boş',
    pfAuthorMissingDetail: 'Arşivleme için yazar alanı doldurulabilir.',
    pfLowText: '{n} sayfada aranabilir metin düşük',
    pfLowTextDetail: 'Sayfalar: {list}. Tara ve OCR aracını kullanabilirsiniz.',
    pfTextOk: 'Tüm sayfalarda metin katmanı mevcut',
    pfNoBookmarks: 'Yer imi (içindekiler) yok',
    pfNoBookmarksDetail: 'Çok sayfalı belgelerde hızlı erişim için yer imleri önerilir.',
    pfMixedSizes: 'Karışık sayfa boyutları tespit edildi',
    pfMixedSizesDetail: 'Baskı öncesi ölçekleme ve kırpma ayarlarını kontrol edin.',
    pfSizesOk: 'Sayfa boyutları tutarlı',
    pfPendingRedact: '{n} uygulanmamış sansür işareti',
    pfPendingRedactDetail: 'Belgeyi paylaşmadan önce Sansürleri Uygula işlemini tamamlayın.',
    pfAnnotsInfo: '{a} açıklama · {f} form alanı mevcut',
    pfAnnotsInfoDetail: 'Baskı veya değiştirilemez arşiv için Düzleştir önerilir.',
    pipeContractName: 'Sözleşme Hazırlama',
    pipeContractDesc: 'Altbilgi sayfa numarası ekler, Bates numarası uygular ve üstveriyi düzenler.',
    pipeContractS1: 'Sayfa numarası altbilgisi ekle',
    pipeContractS2: 'Bates numarası uygula',
    pipeContractS3: 'Başlık ve dil bilgisini güncelle',
    pipePrintName: 'Baskıya Hazırla',
    pipePrintDesc: 'Açıklamaları ve formları düzleştirir, isteğe bağlı gri tonlamaya çevirir.',
    pipePrintS1: 'Açıklamaları ve formları düzleştir',
    pipePrintS2: 'Gri tonlamaya dönüştür',
    pipeConfName: 'Gizli Belge Arşivleme',
    pipeConfDesc: 'GİZLİ filigranı uygular, üstveriyi temizler ve PDF çıktısını düzleştirir.',
    pipeConfS1: 'GİZLİ filigranı ekle',
    pipeConfS2: 'Gizli üstveriyi ve yazar bilgisini temizle',
    pipeConfS3: 'Güvenli arşiv için düzleştir',
  },
  en: {
    rbLeftPanel: 'Left panel',
    rbLeftPanelAria: 'Toggle left sidebar',
    rbUndo: 'Undo',
    rbRedo: 'Redo',
    rbToolbarAria: 'PDF editing tools',
    rbSelect: 'Select',
    rbHand: 'Hand',
    rbText: 'Text',
    rbLink: 'Link',
    rbImage: 'Add image',
    rbHighlight: 'Highlight',
    rbUnderline: 'Underline',
    rbStrikeout: 'Strikeout',
    rbNote: 'Note',
    rbDraw: 'Draw',
    rbRect: 'Rectangle',
    rbEllipse: 'Ellipse',
    rbArrow: 'Arrow',
    rbStamp: 'Stamp',
    rbMeasure: 'Measure',
    rbRedact: 'Redact',
    rbSearch: 'Find',
    rbSearchAria: 'Find in document',
    rbPrint: 'Print',
    rbInspector: 'Tool inspector',
    rbInspectorAria: 'Toggle right tool panel',
    sbAria: 'Document sidebar',
    sbGotoPage: 'Go to page {n}',
    sbRotatePage: 'Rotate page {n} 90 degrees',
    sbDeletePage: 'Delete page {n}',
    sbDeleteBm: 'Delete bookmark {title}',
    sbPageShort: 'p.{n}',
    sbPageKind: 'Page {n} · {kind}',
    sbReopen: 'Reopen',
    sbMarkResolved: 'Mark resolved',
    sbDeleteAnnot: 'Delete annotation',
    sbMarkFallback: 'Annotation',
    sbDownloadFile: 'Download {name}',
    sbRemoveFile: 'Remove {name}',
    orgMoveLeft: 'Move page {n} left',
    orgMoveRight: 'Move page {n} right',
    orgRotateLeft: 'Rotate page {n} left',
    orgRotateRight: 'Rotate page {n} right',
    orgDuplicate: 'Duplicate page {n}',
    orgDelete: 'Delete page {n}',
    vpHudAria: 'Page and zoom controls',
    vpMatches: '{n} matches',
    vpLinkArea: 'Link area',
    vpOptA: 'Option A',
    vpOptB: 'Option B',
    vpOptC: 'Option C',
    vpRadioOpt: 'Option',
    vpListOpt: 'Dropdown',
    vpSigField: 'Signature Field',
    vpDeleteMeasure: 'Delete measurement',
    vpRedactedBadge: 'REDACTED',
    vpPageTextBox: 'Page text box',
    vpOpenNote: 'Open sticky note',
    vpNoteContent: 'Note content',
    vpAltSig: 'Digital signature',
    vpAltImg: 'Inserted image',
    vpDelete: 'Delete',
    vpPageN: 'Page {n}',
    vpLinkFallback: 'Link',
    rpDrawerAria: 'Tool inspector panel',
    rpRailAria: 'Quick tool rail',
    rpColor: 'Color',
    rpStrokeWidth: 'Stroke Width',
    rpFontSize: 'Font Size',
    rpStampPresets: 'Stamp Presets',
    rpCustomStampPh: 'Custom stamp text...',
    rpPick: 'Use',
    rpMeasureUnit: 'Measurement Unit',
    rpUnitMm: 'Millimeters (mm)',
    rpUnitCm: 'Centimeters (cm)',
    rpUnitIn: 'Inches (in)',
    rpUnitPt: 'Points (pt)',
    rpSelectedItem: 'Selected Item ({kind})',
    rpDeleteItem: 'Delete selected item',
    rpDelete: 'Delete',
    rpLinkUrl: 'Web Link (URL)',
    rpLinkPage: 'or Internal Page',
    rpWidth: 'Width',
    stampApproved: 'APPROVED',
    stampRejected: 'REJECTED',
    stampDraft: 'DRAFT',
    stampConfidential: 'CONFIDENTIAL',
    stampUrgent: 'URGENT',
    stampReviewed: 'REVIEWED',
    stampPaid: 'PAID',
    stampFinal: 'FINAL',
    wmEnable: 'Enable watermark',
    wmText: 'Text',
    wmPosition: 'Position',
    wmPosCenter: 'Center',
    wmPosTop: 'Top',
    wmPosBottom: 'Bottom',
    wmPosTile: 'Tile (Repeat)',
    wmOpacity: 'Opacity',
    wmAngle: 'Angle',
    wmRange: 'Page Range (empty = all)',
    wmRangePh: 'e.g. 1-2, 4',
    hfEnable: 'Enable header & footer',
    hfVars: 'Variables:',
    hfLeft: 'Header Left',
    hfCenter: 'Header Center',
    hfRight: 'Header Right',
    hfFootLeft: 'Footer Left',
    hfFootCenter: 'Footer Center',
    hfFootRight: 'Footer Right',
    batesEnable: 'Show Bates numbering',
    batesPreview: 'Preview:',
    batesPrefix: 'Prefix',
    batesStart: 'Start Number',
    batesDigits: 'Digits',
    batesPos: 'Position',
    batesBR: 'Bottom Right',
    batesBL: 'Bottom Left',
    batesTR: 'Top Right',
    batesTL: 'Top Left',
    cropHint: 'The dashed red frame is a live preview; applied as CropBox on Save PDF.',
    cropTop: 'Top (mm)',
    cropRight: 'Right (mm)',
    cropBottom: 'Bottom (mm)',
    cropLeft: 'Left (mm)',
    cropReset: 'Reset Crop',
    bgEnable: 'Enable background tint',
    bgTint: 'Tint {c}',
    bgOpacity: 'Intensity',
    metaTitle: 'Title',
    metaAuthor: 'Author',
    metaSubject: 'Subject',
    metaKeywords: 'Keywords (comma-separated)',
    metaLanguage: 'Language Code',
    metaCreator: 'Creator',
    metaPages: 'Pages',
    metaSize: 'Size',
    metaDimensions: 'Dimensions',
    fsQuickTools: 'Quick Fill Tools',
    fsText: 'Type Text',
    fsCheck: 'Check (✓)',
    fsCross: 'Cross (✕)',
    fsDot: 'Dot (•)',
    fsDate: 'Today’s Date',
    fsSavedSigs: 'Saved Signatures',
    fsNewSig: 'New Signature',
    fsCreateFirst: 'Create Your First Signature',
    fsDeleteSig: 'Delete signature {label}',
    fsPlaceHint: 'Select a signature, then click anywhere on the page to place it.',
    formDesignMode: 'Design Mode',
    formFillMode: 'Fill Mode',
    formAddField: 'Add AcroForm Field',
    formText: 'Text Box',
    formCheckbox: 'Checkbox',
    formRadio: 'Radio Button',
    formDropdown: 'Dropdown',
    formSignature: 'Signature Field',
    formFieldProps: 'Field Properties',
    formFieldId: 'Field ID',
    formLabel: 'Label',
    formOptions: 'Options (one per line)',
    formExportJson: 'Export Form Data (JSON)',
    formImportJson: 'Import JSON Data',
    redactDesc: 'Draw boxes over sensitive text or images. Once applied, content is permanently blackened and cannot be undone.',
    redactSelectTool: 'Select Redaction Box Tool',
    redactPending: 'Pending marks',
    redactApplying: 'Applying...',
    redactApply: 'Apply Redactions Permanently',
    optCurrentSize: 'Current size',
    optPrint: 'Print',
    optBalanced: 'Balanced',
    optWeb: 'Web',
    optQuality: 'Image Quality',
    optGrayscale: 'Convert to grayscale (extra savings)',
    optBusy: 'Optimizing...',
    optBtn: 'Optimize & Download',
    optNew: 'New',
    optSaved: '{n}% saved',
    optCompact: 'already compact',
    pfGoFix: 'Go to Fix',
    pfFlatten: 'Flatten All Layers',
    pfGrayscale: 'Download Grayscale Print PDF',
    actDesc: 'Run repeatable multi-step document actions in one click.',
    actRun: 'Run Workflow',
    rtTauri: 'macOS Desktop App (Tauri)',
    rtElectron: 'macOS Desktop App (Electron)',
    rtPwa: 'Supported Browser / Desktop App',
    rtWeb: 'Web Preview (ready for macOS packaging)',
    toastOpenFail: 'Could not open {name}: {msg}',
    toastOpenedWith: 'Opened {name} in Folio.',
    toastNeedPdf: 'Open a PDF first to use this tool.',
    toastImageAdded: 'Image added to page.',
    toastMerged: 'Merged and opened {name}.',
    toastPagesRotated: 'Pages rotated.',
    toastDeleteFail: 'Could not delete',
    toastPageDup: 'Page {n} duplicated.',
    toastPageOrder: 'Page order updated.',
    toastBlankInserted: 'Blank page added.',
    toastSplitDone: 'Split into {n} files and downloaded.',
    toastPageRotated: 'Page {n} rotated.',
    toastPageDeleted: 'Page {n} deleted.',
    toastRedacted: 'Redactions permanently applied and underlying layer cleared.',
    toastSanitized: 'All hidden metadata removed.',
    toastOptimized: 'Optimized PDF downloaded.',
    toastFlattened: 'Document layers flattened.',
    toastScanExported: 'Enhanced scan PDF downloaded.',
    toastFormImported: 'Form data imported.',
    toastInvalidJson: 'Invalid JSON file.',
    toastActionDone: 'Workflow “{name}” completed.',
    toastSigSaved: 'Signature saved. Click on the page to place it.',
    pfCatAccess: 'Accessibility',
    pfCatMeta: 'Metadata',
    pfCatPrint: 'Print Production',
    pfCatSec: 'Security',
    pfTitleMissing: 'Document title is missing',
    pfTitleMissingDetail: 'Define a title for screen readers and search indexes.',
    pfTitleOk: 'Document title is set',
    pfLangMissing: 'Document language not set',
    pfLangMissingDetail: 'A language code (e.g. en-US) is recommended for speech engines.',
    pfAuthorMissing: 'Author field is empty',
    pfAuthorMissingDetail: 'Add an author name for archival indexing.',
    pfLowText: 'Low searchable text on {n} page(s)',
    pfLowTextDetail: 'Pages: {list}. Use Scan & OCR to extract text.',
    pfTextOk: 'Text layer present on all pages',
    pfNoBookmarks: 'No bookmarks (outline)',
    pfNoBookmarksDetail: 'Bookmarks help navigate multi-page documents quickly.',
    pfMixedSizes: 'Mixed page sizes detected',
    pfMixedSizesDetail: 'Verify scaling and crop settings before printing.',
    pfSizesOk: 'Consistent page sizes',
    pfPendingRedact: '{n} unapplied redaction mark(s)',
    pfPendingRedactDetail: 'Apply redactions permanently before sharing this document.',
    pfAnnotsInfo: '{a} annotation(s) · {f} form field(s)',
    pfAnnotsInfoDetail: 'Flattening is recommended for print or immutable archives.',
    pipeContractName: 'Contract Prep',
    pipeContractDesc: 'Adds page-number footer, Bates numbering, and updates metadata.',
    pipeContractS1: 'Add page number footer',
    pipeContractS2: 'Apply Bates numbering',
    pipeContractS3: 'Update title and language',
    pipePrintName: 'Prepare for Print',
    pipePrintDesc: 'Flattens annotations/forms and optionally converts to grayscale.',
    pipePrintS1: 'Flatten annotations and forms',
    pipePrintS2: 'Convert to grayscale',
    pipeConfName: 'Confidential Archive',
    pipeConfDesc: 'Adds CONFIDENTIAL watermark, sanitizes metadata, and flattens PDF.',
    pipeConfS1: 'Add CONFIDENTIAL watermark',
    pipeConfS2: 'Clear hidden metadata and author',
    pipeConfS3: 'Flatten for secure archive',
  },
  es: {
    rbLeftPanel: 'Panel izquierdo',
    rbLeftPanelAria: 'Mostrar/ocultar barra lateral',
    rbUndo: 'Deshacer',
    rbRedo: 'Rehacer',
    rbToolbarAria: 'Herramientas de edición PDF',
    rbSelect: 'Seleccionar',
    rbHand: 'Mano',
    rbText: 'Texto',
    rbLink: 'Enlace',
    rbImage: 'Añadir imagen',
    rbHighlight: 'Resaltar',
    rbUnderline: 'Subrayar',
    rbStrikeout: 'Tachar',
    rbNote: 'Nota',
    rbDraw: 'Dibujar',
    rbRect: 'Rectángulo',
    rbEllipse: 'Elipse',
    rbArrow: 'Flecha',
    rbStamp: 'Sello',
    rbMeasure: 'Medir',
    rbRedact: 'Censurar',
    rbSearch: 'Buscar',
    rbSearchAria: 'Buscar en el documento',
    rbPrint: 'Imprimir',
    rbInspector: 'Inspector',
    rbInspectorAria: 'Mostrar/ocultar panel derecho',
    sbAria: 'Barra lateral del documento',
    sbGotoPage: 'Ir a la página {n}',
    sbRotatePage: 'Girar página {n} 90 grados',
    sbDeletePage: 'Eliminar página {n}',
    sbDeleteBm: 'Eliminar marcador {title}',
    sbPageShort: 'p.{n}',
    sbPageKind: 'Página {n} · {kind}',
    sbReopen: 'Reabrir',
    sbMarkResolved: 'Marcar resuelto',
    sbDeleteAnnot: 'Eliminar anotación',
    sbMarkFallback: 'Anotación',
    sbDownloadFile: 'Descargar {name}',
    sbRemoveFile: 'Quitar {name}',
    orgMoveLeft: 'Mover página {n} a la izquierda',
    orgMoveRight: 'Mover página {n} a la derecha',
    orgRotateLeft: 'Girar página {n} a la izquierda',
    orgRotateRight: 'Girar página {n} a la derecha',
    orgDuplicate: 'Duplicar página {n}',
    orgDelete: 'Eliminar página {n}',
    vpHudAria: 'Controles de página y zoom',
    vpMatches: '{n} coincidencias',
    vpLinkArea: 'Área de enlace',
    vpOptA: 'Opción A',
    vpOptB: 'Opción B',
    vpOptC: 'Opción C',
    vpRadioOpt: 'Opción',
    vpListOpt: 'Lista',
    vpSigField: 'Campo de firma',
    vpDeleteMeasure: 'Eliminar medición',
    vpRedactedBadge: 'CENSURADO',
    vpPageTextBox: 'Cuadro de texto',
    vpOpenNote: 'Abrir nota',
    vpNoteContent: 'Contenido de nota',
    vpAltSig: 'Firma digital',
    vpAltImg: 'Imagen insertada',
    vpDelete: 'Eliminar',
    vpPageN: 'Página {n}',
    vpLinkFallback: 'Enlace',
    rpDrawerAria: 'Panel de ajustes de herramienta',
    rpRailAria: 'Barra rápida de herramientas',
    rpColor: 'Color',
    rpStrokeWidth: 'Grosor de línea',
    rpFontSize: 'Tamaño de fuente',
    rpStampPresets: 'Sellos predefinidos',
    rpCustomStampPh: 'Texto de sello personalizado...',
    rpPick: 'Usar',
    rpMeasureUnit: 'Unidad de medida',
    rpUnitMm: 'Milímetros (mm)',
    rpUnitCm: 'Centímetros (cm)',
    rpUnitIn: 'Pulgadas (in)',
    rpUnitPt: 'Puntos (pt)',
    rpSelectedItem: 'Elemento seleccionado ({kind})',
    rpDeleteItem: 'Eliminar elemento',
    rpDelete: 'Eliminar',
    rpLinkUrl: 'Enlace web (URL)',
    rpLinkPage: 'o página interna',
    rpWidth: 'Ancho',
    stampApproved: 'APROBADO',
    stampRejected: 'RECHAZADO',
    stampDraft: 'BORRADOR',
    stampConfidential: 'CONFIDENCIAL',
    stampUrgent: 'URGENTE',
    stampReviewed: 'REVISADO',
    stampPaid: 'PAGADO',
    stampFinal: 'FINAL',
    wmEnable: 'Activar marca de agua',
    wmText: 'Texto',
    wmPosition: 'Posición',
    wmPosCenter: 'Centro',
    wmPosTop: 'Superior',
    wmPosBottom: 'Inferior',
    wmPosTile: 'Mosaico',
    wmOpacity: 'Opacidad',
    wmAngle: 'Ángulo',
    wmRange: 'Rango de páginas (vacío = todas)',
    wmRangePh: 'ej. 1-2, 4',
    hfEnable: 'Activar encabezado y pie',
    hfVars: 'Variables:',
    hfLeft: 'Encabezado Izq.',
    hfCenter: 'Encabezado Centro',
    hfRight: 'Encabezado Der.',
    hfFootLeft: 'Pie Izq.',
    hfFootCenter: 'Pie Centro',
    hfFootRight: 'Pie Der.',
    batesEnable: 'Mostrar numeración Bates',
    batesPreview: 'Vista previa:',
    batesPrefix: 'Prefijo',
    batesStart: 'Inicio',
    batesDigits: 'Dígitos',
    batesPos: 'Posición',
    batesBR: 'Abajo Derecha',
    batesBL: 'Abajo Izquierda',
    batesTR: 'Arriba Derecha',
    batesTL: 'Arriba Izquierda',
    cropHint: 'El marco rojo es vista previa; se aplica al guardar el PDF.',
    cropTop: 'Arriba (mm)',
    cropRight: 'Derecha (mm)',
    cropBottom: 'Abajo (mm)',
    cropLeft: 'Izquierda (mm)',
    cropReset: 'Restablecer recorte',
    bgEnable: 'Activar tono de fondo',
    bgTint: 'Tono {c}',
    bgOpacity: 'Intensidad',
    metaTitle: 'Título',
    metaAuthor: 'Autor',
    metaSubject: 'Asunto',
    metaKeywords: 'Palabras clave (con comas)',
    metaLanguage: 'Código de idioma',
    metaCreator: 'Creador',
    metaPages: 'Páginas',
    metaSize: 'Tamaño',
    metaDimensions: 'Dimensiones',
    fsQuickTools: 'Herramientas rápidas',
    fsText: 'Escribir texto',
    fsCheck: 'Marca (✓)',
    fsCross: 'Cruz (✕)',
    fsDot: 'Punto (•)',
    fsDate: 'Fecha de hoy',
    fsSavedSigs: 'Firmas guardadas',
    fsNewSig: 'Nueva firma',
    fsCreateFirst: 'Crea tu primera firma',
    fsDeleteSig: 'Eliminar firma {label}',
    fsPlaceHint: 'Selecciona una firma y haz clic en la página para colocarla.',
    formDesignMode: 'Modo diseño',
    formFillMode: 'Modo relleno',
    formAddField: 'Añadir campo AcroForm',
    formText: 'Cuadro de texto',
    formCheckbox: 'Casilla',
    formRadio: 'Botón radio',
    formDropdown: 'Lista desplegable',
    formSignature: 'Campo de firma',
    formFieldProps: 'Propiedades del campo',
    formFieldId: 'ID del campo',
    formLabel: 'Etiqueta',
    formOptions: 'Opciones (una por línea)',
    formExportJson: 'Exportar datos JSON',
    formImportJson: 'Importar JSON',
    redactDesc: 'Dibuja sobre datos sensibles. Al aplicarlo, el contenido queda permanentemente negro e irreversible.',
    redactSelectTool: 'Seleccionar herramienta de censura',
    redactPending: 'Marcas pendientes',
    redactApplying: 'Aplicando...',
    redactApply: 'Aplicar censura permanentemente',
    optCurrentSize: 'Tamaño actual',
    optPrint: 'Impresión',
    optBalanced: 'Equilibrado',
    optWeb: 'Web',
    optQuality: 'Calidad de imagen',
    optGrayscale: 'Escala de grises (más ahorro)',
    optBusy: 'Optimizando...',
    optBtn: 'Optimizar y descargar',
    optNew: 'Nuevo',
    optSaved: '{n}% ahorrado',
    optCompact: 'ya compacto',
    pfGoFix: 'Ir a corregir',
    pfFlatten: 'Acoplar todas las capas',
    pfGrayscale: 'Descargar PDF en grises',
    actDesc: 'Ejecuta acciones repetitivas en un solo clic.',
    actRun: 'Ejecutar flujo',
    rtTauri: 'App de escritorio macOS (Tauri)',
    rtElectron: 'App de escritorio macOS (Electron)',
    rtPwa: 'Navegador / App compatible',
    rtWeb: 'Vista web (lista para macOS)',
    toastOpenFail: 'No se pudo abrir {name}: {msg}',
    toastOpenedWith: '{name} abierto en Folio.',
    toastNeedPdf: 'Abre un PDF primero.',
    toastImageAdded: 'Imagen añadida.',
    toastMerged: '{name} combinado y abierto.',
    toastPagesRotated: 'Páginas giradas.',
    toastDeleteFail: 'No se pudo eliminar',
    toastPageDup: 'Página {n} duplicada.',
    toastPageOrder: 'Orden actualizado.',
    toastBlankInserted: 'Página en blanco añadida.',
    toastSplitDone: 'Dividido en {n} archivos.',
    toastPageRotated: 'Página {n} girada.',
    toastPageDeleted: 'Página {n} eliminada.',
    toastRedacted: 'Censura aplicada permanentemente.',
    toastSanitized: 'Metadatos ocultos eliminados.',
    toastOptimized: 'PDF optimizado descargado.',
    toastFlattened: 'Capas acopladas.',
    toastScanExported: 'PDF escaneado mejorado descargado.',
    toastFormImported: 'Datos de formulario importados.',
    toastInvalidJson: 'Archivo JSON inválido.',
    toastActionDone: 'Flujo “{name}” completado.',
    toastSigSaved: 'Firma guardada. Haz clic para colocarla.',
    pfCatAccess: 'Accesibilidad',
    pfCatMeta: 'Metadatos',
    pfCatPrint: 'Impresión',
    pfCatSec: 'Seguridad',
    pfTitleMissing: 'Falta el título del documento',
    pfTitleMissingDetail: 'Define un título para lectores de pantalla y búsqueda.',
    pfTitleOk: 'Título definido',
    pfLangMissing: 'Idioma no especificado',
    pfLangMissingDetail: 'Se recomienda un código de idioma (ej. es-ES).',
    pfAuthorMissing: 'Autor vacío',
    pfAuthorMissingDetail: 'Puedes añadir el autor para archivo.',
    pfLowText: 'Poco texto buscable en {n} página(s)',
    pfLowTextDetail: 'Páginas: {list}. Usa Escanear y OCR.',
    pfTextOk: 'Capa de texto presente en todas las páginas',
    pfNoBookmarks: 'Sin marcadores',
    pfNoBookmarksDetail: 'Se recomiendan marcadores en documentos largos.',
    pfMixedSizes: 'Tamaños de página mixtos',
    pfMixedSizesDetail: 'Revisa el escalado antes de imprimir.',
    pfSizesOk: 'Tamaños de página consistentes',
    pfPendingRedact: '{n} marca(s) de censura pendientes',
    pfPendingRedactDetail: 'Aplica la censura antes de compartir.',
    pfAnnotsInfo: '{a} anotación(es) · {f} campo(s)',
    pfAnnotsInfoDetail: 'Se recomienda acoplar antes de imprimir.',
    pipeContractName: 'Preparar contrato',
    pipeContractDesc: 'Añade pie con número de página, Bates y metadatos.',
    pipeContractS1: 'Añadir pie de página',
    pipeContractS2: 'Aplicar numeración Bates',
    pipeContractS3: 'Actualizar título e idioma',
    pipePrintName: 'Preparar para imprimir',
    pipePrintDesc: 'Acopla anotaciones y formularios.',
    pipePrintS1: 'Acoplar anotaciones y formularios',
    pipePrintS2: 'Convertir a escala de grises',
    pipeConfName: 'Archivo confidencial',
    pipeConfDesc: 'Añade marca CONFIDENCIAL, limpia metadatos y acopla.',
    pipeConfS1: 'Añadir marca CONFIDENCIAL',
    pipeConfS2: 'Eliminar metadatos ocultos',
    pipeConfS3: 'Acoplar para archivo seguro',
  },
  fr: {
    rbLeftPanel: 'Panneau gauche',
    rbLeftPanelAria: 'Afficher/masquer le volet gauche',
    rbUndo: 'Annuler',
    rbRedo: 'Rétablir',
    rbToolbarAria: 'Outils d’édition PDF',
    rbSelect: 'Sélectionner',
    rbHand: 'Main',
    rbText: 'Texte',
    rbLink: 'Lien',
    rbImage: 'Ajouter image',
    rbHighlight: 'Surligner',
    rbUnderline: 'Souligner',
    rbStrikeout: 'Barrer',
    rbNote: 'Note',
    rbDraw: 'Dessiner',
    rbRect: 'Rectangle',
    rbEllipse: 'Ellipse',
    rbArrow: 'Flèche',
    rbStamp: 'Tampon',
    rbMeasure: 'Mesurer',
    rbRedact: 'Biffer',
    rbSearch: 'Rechercher',
    rbSearchAria: 'Rechercher dans le document',
    rbPrint: 'Imprimer',
    rbInspector: 'Inspecteur',
    rbInspectorAria: 'Afficher/masquer le panneau droit',
    sbAria: 'Barre latérale du document',
    sbGotoPage: 'Aller à la page {n}',
    sbRotatePage: 'Pivoter la page {n} de 90°',
    sbDeletePage: 'Supprimer la page {n}',
    sbDeleteBm: 'Supprimer le signet {title}',
    sbPageShort: 'p.{n}',
    sbPageKind: 'Page {n} · {kind}',
    sbReopen: 'Rouvrir',
    sbMarkResolved: 'Marquer résolu',
    sbDeleteAnnot: 'Supprimer l’annotation',
    sbMarkFallback: 'Annotation',
    sbDownloadFile: 'Télécharger {name}',
    sbRemoveFile: 'Retirer {name}',
    orgMoveLeft: 'Déplacer page {n} à gauche',
    orgMoveRight: 'Déplacer page {n} à droite',
    orgRotateLeft: 'Pivoter page {n} à gauche',
    orgRotateRight: 'Pivoter page {n} à droite',
    orgDuplicate: 'Dupliquer page {n}',
    orgDelete: 'Supprimer page {n}',
    vpHudAria: 'Contrôles de page et zoom',
    vpMatches: '{n} résultats',
    vpLinkArea: 'Zone de lien',
    vpOptA: 'Option A',
    vpOptB: 'Option B',
    vpOptC: 'Option C',
    vpRadioOpt: 'Option',
    vpListOpt: 'Liste',
    vpSigField: 'Champ signature',
    vpDeleteMeasure: 'Supprimer la mesure',
    vpRedactedBadge: 'BIFFÉ',
    vpPageTextBox: 'Zone de texte',
    vpOpenNote: 'Ouvrir la note',
    vpNoteContent: 'Contenu de la note',
    vpAltSig: 'Signature numérique',
    vpAltImg: 'Image insérée',
    vpDelete: 'Supprimer',
    vpPageN: 'Page {n}',
    vpLinkFallback: 'Lien',
    rpDrawerAria: 'Panneau d’inspecteur',
    rpRailAria: 'Barre rapide d’outils',
    rpColor: 'Couleur',
    rpStrokeWidth: 'Épaisseur du trait',
    rpFontSize: 'Taille de police',
    rpStampPresets: 'Modèles de tampon',
    rpCustomStampPh: 'Texte de tampon personnalisé...',
    rpPick: 'Utiliser',
    rpMeasureUnit: 'Unité de mesure',
    rpUnitMm: 'Millimètres (mm)',
    rpUnitCm: 'Centimètres (cm)',
    rpUnitIn: 'Pouces (in)',
    rpUnitPt: 'Points (pt)',
    rpSelectedItem: 'Élément sélectionné ({kind})',
    rpDeleteItem: 'Supprimer l’élément',
    rpDelete: 'Supprimer',
    rpLinkUrl: 'Lien Web (URL)',
    rpLinkPage: 'ou page interne',
    rpWidth: 'Largeur',
    stampApproved: 'APPROUVÉ',
    stampRejected: 'REFUSÉ',
    stampDraft: 'BROUILLON',
    stampConfidential: 'CONFIDENTIEL',
    stampUrgent: 'URGENT',
    stampReviewed: 'VÉRIFIÉ',
    stampPaid: 'PAYÉ',
    stampFinal: 'FINAL',
    wmEnable: 'Activer le filigrane',
    wmText: 'Texte',
    wmPosition: 'Position',
    wmPosCenter: 'Centre',
    wmPosTop: 'Haut',
    wmPosBottom: 'Bas',
    wmPosTile: 'Mosaïque',
    wmOpacity: 'Opacité',
    wmAngle: 'Angle',
    wmRange: 'Pages (vide = toutes)',
    wmRangePh: 'ex. 1-2, 4',
    hfEnable: 'Activer en-tête et pied',
    hfVars: 'Variables :',
    hfLeft: 'En-tête gauche',
    hfCenter: 'En-tête centre',
    hfRight: 'En-tête droite',
    hfFootLeft: 'Pied gauche',
    hfFootCenter: 'Pied centre',
    hfFootRight: 'Pied droite',
    batesEnable: 'Afficher numérotation Bates',
    batesPreview: 'Aperçu :',
    batesPrefix: 'Préfixe',
    batesStart: 'Début',
    batesDigits: 'Chiffres',
    batesPos: 'Position',
    batesBR: 'Bas droite',
    batesBL: 'Bas gauche',
    batesTR: 'Haut droite',
    batesTL: 'Haut gauche',
    cropHint: 'Le cadre rouge est un aperçu ; appliqué lors de l’enregistrement.',
    cropTop: 'Haut (mm)',
    cropRight: 'Droite (mm)',
    cropBottom: 'Bas (mm)',
    cropLeft: 'Gauche (mm)',
    cropReset: 'Réinitialiser',
    bgEnable: 'Activer couleur de fond',
    bgTint: 'Teinte {c}',
    bgOpacity: 'Intensité',
    metaTitle: 'Titre',
    metaAuthor: 'Auteur',
    metaSubject: 'Sujet',
    metaKeywords: 'Mots-clés (virgules)',
    metaLanguage: 'Code langue',
    metaCreator: 'Créateur',
    metaPages: 'Pages',
    metaSize: 'Taille',
    metaDimensions: 'Dimensions',
    fsQuickTools: 'Outils de remplissage',
    fsText: 'Texte',
    fsCheck: 'Coche (✓)',
    fsCross: 'Croix (✕)',
    fsDot: 'Point (•)',
    fsDate: 'Date du jour',
    fsSavedSigs: 'Signatures enregistrées',
    fsNewSig: 'Nouvelle signature',
    fsCreateFirst: 'Créer votre première signature',
    fsDeleteSig: 'Supprimer {label}',
    fsPlaceHint: 'Sélectionnez une signature puis cliquez sur la page.',
    formDesignMode: 'Mode conception',
    formFillMode: 'Mode remplissage',
    formAddField: 'Ajouter champ AcroForm',
    formText: 'Champ texte',
    formCheckbox: 'Case à cocher',
    formRadio: 'Bouton radio',
    formDropdown: 'Liste déroulante',
    formSignature: 'Champ signature',
    formFieldProps: 'Propriétés du champ',
    formFieldId: 'ID du champ',
    formLabel: 'Libellé',
    formOptions: 'Options (une par ligne)',
    formExportJson: 'Exporter données JSON',
    formImportJson: 'Importer JSON',
    redactDesc: 'Tracez sur les données sensibles. Une fois appliqué, le contenu est définitivement noirci.',
    redactSelectTool: 'Choisir l’outil de biffure',
    redactPending: 'Marques en attente',
    redactApplying: 'Application...',
    redactApply: 'Appliquer définitivement',
    optCurrentSize: 'Taille actuelle',
    optPrint: 'Impression',
    optBalanced: 'Équilibré',
    optWeb: 'Web',
    optQuality: 'Qualité d’image',
    optGrayscale: 'Niveaux de gris (gain supplémentaire)',
    optBusy: 'Optimisation...',
    optBtn: 'Optimiser et télécharger',
    optNew: 'Nouveau',
    optSaved: '{n}% économisés',
    optCompact: 'déjà compact',
    pfGoFix: 'Corriger',
    pfFlatten: 'Aplatir toutes les couches',
    pfGrayscale: 'PDF niveaux de gris',
    actDesc: 'Exécutez des actions répétitives en un clic.',
    actRun: 'Lancer le flux',
    rtTauri: 'App macOS (Tauri)',
    rtElectron: 'App macOS (Electron)',
    rtPwa: 'Navigateur / App compatible',
    rtWeb: 'Aperçu Web (prêt pour macOS)',
    toastOpenFail: 'Impossible d’ouvrir {name} : {msg}',
    toastOpenedWith: '{name} ouvert dans Folio.',
    toastNeedPdf: 'Ouvrez d’abord un PDF.',
    toastImageAdded: 'Image ajoutée.',
    toastMerged: '{name} fusionné et ouvert.',
    toastPagesRotated: 'Pages pivotées.',
    toastDeleteFail: 'Échec de la suppression',
    toastPageDup: 'Page {n} dupliquée.',
    toastPageOrder: 'Ordre des pages mis à jour.',
    toastBlankInserted: 'Page vierge ajoutée.',
    toastSplitDone: 'Divisé en {n} fichiers.',
    toastPageRotated: 'Page {n} pivotée.',
    toastPageDeleted: 'Page {n} supprimée.',
    toastRedacted: 'Biffures appliquées définitivement.',
    toastSanitized: 'Métadonnées cachées supprimées.',
    toastOptimized: 'PDF optimisé téléchargé.',
    toastFlattened: 'Couches aplaties.',
    toastScanExported: 'Scan amélioré téléchargé.',
    toastFormImported: 'Données importées.',
    toastInvalidJson: 'Fichier JSON invalide.',
    toastActionDone: 'Flux « {name} » terminé.',
    toastSigSaved: 'Signature enregistrée.',
    pfCatAccess: 'Accessibilité',
    pfCatMeta: 'Métadonnées',
    pfCatPrint: 'Impression',
    pfCatSec: 'Sécurité',
    pfTitleMissing: 'Titre du document manquant',
    pfTitleMissingDetail: 'Définissez un titre pour l’accessibilité et la recherche.',
    pfTitleOk: 'Titre défini',
    pfLangMissing: 'Langue non définie',
    pfLangMissingDetail: 'Un code de langue (ex. fr-FR) est recommandé.',
    pfAuthorMissing: 'Auteur vide',
    pfAuthorMissingDetail: 'Ajoutez un auteur pour l’archivage.',
    pfLowText: 'Peu de texte sur {n} page(s)',
    pfLowTextDetail: 'Pages : {list}. Utilisez Numériser et OCR.',
    pfTextOk: 'Couche texte présente partout',
    pfNoBookmarks: 'Aucun signet',
    pfNoBookmarksDetail: 'Ajoutez des signets pour les documents longs.',
    pfMixedSizes: 'Formats de page mixtes',
    pfMixedSizesDetail: 'Vérifiez l’échelle avant impression.',
    pfSizesOk: 'Formats cohérents',
    pfPendingRedact: '{n} biffure(s) en attente',
    pfPendingRedactDetail: 'Appliquez-les avant de partager.',
    pfAnnotsInfo: '{a} annotation(s) · {f} champ(s)',
    pfAnnotsInfoDetail: 'Aplatissement recommandé pour l’impression.',
    pipeContractName: 'Préparation contrat',
    pipeContractDesc: 'Ajoute pied de page, Bates et métadonnées.',
    pipeContractS1: 'Ajouter pied de page',
    pipeContractS2: 'Numérotation Bates',
    pipeContractS3: 'Mettre à jour titre et langue',
    pipePrintName: 'Prêt pour impression',
    pipePrintDesc: 'Aplatit annotations et formulaires.',
    pipePrintS1: 'Aplatir annotations et formulaires',
    pipePrintS2: 'Convertir en niveaux de gris',
    pipeConfName: 'Archive confidentielle',
    pipeConfDesc: 'Filigrane CONFIDENTIEL, nettoyage et aplatissement.',
    pipeConfS1: 'Ajouter filigrane CONFIDENTIEL',
    pipeConfS2: 'Effacer métadonnées cachées',
    pipeConfS3: 'Aplatir pour archive',
  },
};

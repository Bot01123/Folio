export interface ExtraTranslationBundle {
  // Quick plain blank PDF
  quickBlankBtn: string;
  quickBlankHint: string;
  quickBlankFileName: string;
  // Session recovery
  settingsSessionTitle: string;
  settingsSessionDesc: string;
  clearSessionBtn: string;
  toastSessionRestored: string;
  toastSessionCleared: string;
  // Real PDF encryption
  encHeading: string;
  encDesc: string;
  encUserPwd: string;
  encUserPwdPh: string;
  encOwnerPwd: string;
  encOwnerPwdPh: string;
  encAllowPrint: string;
  encAllowCopy: string;
  encBtnDownload: string;
  encBtnApply: string;
  encBusy: string;
  encDoneDownload: string;
  encErrShort: string;
  encOptionalPwd: string;
  encOptionalHint: string;
  // Real OCR
  ocrHeading: string;
  ocrDesc: string;
  ocrLangLabel: string;
  ocrRunBtn: string;
  ocrBusy: string;
  ocrProgress: string;
  ocrDone: string;
  ocrErr: string;
  ocrSearchablePdfBtn: string;
  // AllToolsView
  allToolsTitle: string;
  allToolsSubtitle: string;
  allToolsSearchPh: string;
  allToolsAll: string;
  allToolsEmpty: string;
  catEdit: string;
  catPages: string;
  catSignForms: string;
  catComment: string;
  catProtect: string;
  catCombineCompare: string;
  catExport: string;
  catPrintAuto: string;
  catPrintAutoShort: string;
  // OrganizeView
  orgEmptyMsg: string;
  orgPageCount: string;
  orgSelectedCount: string;
  orgSelectAll: string;
  orgDeselectAll: string;
  orgRotate90: string;
  orgBlankPage: string;
  orgInsertPdf: string;
  orgReverse: string;
  orgDeleteSelected: string;
  orgRangePh: string;
  orgExtract: string;
  orgSplitEvery: string;
  orgSplitBtn: string;
  orgPageLabel: string;
  // CombineView
  cmbTitle: string;
  cmbSubtitle: string;
  cmbClear: string;
  cmbAddFile: string;
  cmbDropHint: string;
  cmbRangePh: string;
  cmbOutName: string;
  cmbDownload: string;
  cmbMergeOpen: string;
  cmbMerging: string;
  cmbErrMin: string;
  cmbErrRead: string;
  cmbImageLabel: string;
  // CompareView
  cmpTitle: string;
  cmpSubtitle: string;
  cmpSwap: string;
  cmpLeftHeading: string;
  cmpRightHeading: string;
  cmpNoDoc: string;
  cmpPickPdf: string;
  cmpReportTitle: string;
  cmpAdded: string;
  cmpRemoved: string;
  cmpSame: string;
  cmpNoText: string;
  cmpPickBoth: string;
  // Modals
  expTitle: string;
  expMeta: string;
  expScale: string;
  expScale1: string;
  expScale2: string;
  expScale3: string;
  expBtnDownload: string;
  expBtnBusy: string;
  expPdfTitle: string;
  expPdfDesc: string;
  expFlatTitle: string;
  expFlatDesc: string;
  expGrayTitle: string;
  expGrayDesc: string;
  expPngTitle: string;
  expPngDesc: string;
  expJpgTitle: string;
  expJpgDesc: string;
  expTxtTitle: string;
  expTxtDesc: string;
  expMdTitle: string;
  expMdDesc: string;
  expHtmlTitle: string;
  expHtmlDesc: string;
  expJsonTitle: string;
  expJsonDesc: string;
  cmdSearchPh: string;
  cmdNoMatch: string;
  scTitle: string;
  scCmd: string;
  scOpen: string;
  scSave: string;
  scFind: string;
  scPrint: string;
  scUndo: string;
  scRedo: string;
  scZoom: string;
  scSelect: string;
  scHand: string;
  scText: string;
  scHighlight: string;
  scNote: string;
  scDraw: string;
  scRedact: string;
  scArrows: string;
  sigTitle: string;
  sigDraw: string;
  sigType: string;
  sigUpload: string;
  sigLabel: string;
  sigInk: string;
  sigClear: string;
  sigNamePh: string;
  sigPreview: string;
  sigUploadHint: string;
  sigSaveUse: string;
  pwdTitle: string;
  pwdPrompt: string;
  pwdPh: string;
  pwdUnlock: string;
  pwdWrong: string;
  // LeftSidebar body
  sbPanelTitle: string;
  sbAddBm: string;
  sbBmPh: string;
  sbBmEmpty: string;
  sbAll: string;
  sbNote: string;
  sbHighlight: string;
  sbRedact: string;
  sbCommentsEmpty: string;
  sbAddAttachment: string;
  sbAttachmentsEmpty: string;
  sbUserFallback: string;
  // RightToolPanel sections & common labels
  rpSecProps: string;
  rpSecWm: string;
  rpSecHf: string;
  rpSecBates: string;
  rpSecCrop: string;
  rpSecBg: string;
  rpSecMeta: string;
  rpSecFillSign: string;
  rpSecForms: string;
  rpSecRedact: string;
  rpSecProtect: string;
  rpSecOptimize: string;
  rpSecPreflight: string;
  rpSecScan: string;
  rpSecAccess: string;
  rpSecReadAloud: string;
  rpSecActions: string;
  rpGrpEdit: string;
  rpGrpSign: string;
  rpGrpSec: string;
  rpGrpTools: string;
  rpColor: string;
  rpStrokeWidth: string;
  rpFontSize: string;
  rpStampTemplates: string;
  rpCustomStampPh: string;
  rpSelect: string;
  rpMeasureUnit: string;
  rpSelectedItem: string;
  rpDelete: string;
  rpWidth: string;
  rpEnableWm: string;
  rpWmText: string;
  rpWmPos: string;
  rpPosCenter: string;
  rpPosTop: string;
  rpPosBottom: string;
  rpPosTile: string;
  rpOpacity: string;
  rpAngle: string;
  rpPageRangeAll: string;
  rpEnableHf: string;
  rpEnableBates: string;
  rpBatesPreview: string;
  rpBatesPrefix: string;
  rpBatesStart: string;
  rpBatesDigits: string;
  rpPosition: string;
  rpCropHint: string;
  rpResetCrop: string;
  rpEnableBg: string;
  rpIntensity: string;
  rpMetaTitle: string;
  rpMetaAuthor: string;
  rpMetaSubject: string;
  rpMetaKeywords: string;
  rpMetaLang: string;
  rpMetaCreator: string;
  rpFillTools: string;
  rpSavedSigs: string;
  rpNewSig: string;
  rpCreateFirstSig: string;
  rpSigHint: string;
  rpFormDesign: string;
  rpFormFill: string;
  rpAddFormField: string;
  rpExportFormJson: string;
  rpImportFormJson: string;
  rpRedactDesc: string;
  rpSelectRedactTool: string;
  rpPendingRedacts: string;
  rpApplyRedacts: string;
  rpApplying: string;
  rpSanitizeTitle: string;
  rpSanitizeDesc: string;
  rpSanitizeBtn: string;
  rpCurrentSize: string;
  rpPresetPrint: string;
  rpPresetBalanced: string;
  rpPresetWeb: string;
  rpImageQuality: string;
  rpGrayscaleSave: string;
  rpOptimizeBtn: string;
  rpOptimizing: string;
  rpFlattenBtn: string;
  rpGrayscalePrintBtn: string;
  rpScanDesc: string;
  rpGrayscale: string;
  rpHighContrast: string;
  rpDeskew: string;
  rpBrightness: string;
  rpThreshold: string;
  rpOff: string;
  rpDownloadEnhanced: string;
  rpDownloadTxt: string;
  rpResetFilters: string;
  rpTtsDesc: string;
  rpVoice: string;
  rpDefaultVoice: string;
  rpRate: string;
  rpRead: string;
  rpReRead: string;
  rpStop: string;
  rpActionsDesc: string;
  rpRunFlow: string;
  rpFixGo: string;
  // Viewport HUD
  vpSearchPh: string;
  vpPrevMatch: string;
  vpNextMatch: string;
  vpPrevPage: string;
  vpNextPage: string;
  vpFitWidth: string;
  vpZoomIn: string;
  vpZoomOut: string;
  vpCont: string;
  vpSingle: string;
  vpTwo: string;
  vpDragTabHint: string;
}

export const EXTRA_A: Record<'tr' | 'en' | 'es' | 'fr', ExtraTranslationBundle> = {
  tr: {
    quickBlankBtn: 'Dümdüz Boş PDF',
    quickBlankHint: 'Tek tıkla sade 1 sayfa A4 PDF aç',
    quickBlankFileName: 'Bos_Belge.pdf',
    settingsSessionTitle: 'Açık Belgeleri Otomatik Kaydet',
    settingsSessionDesc: 'Sayfa yenilendiğinde açık sekmeleriniz ve düzenlemeleriniz otomatik geri yüklenir.',
    clearSessionBtn: 'Oturumu Temizle',
    toastSessionRestored: 'Önceki oturumdan {count} belge geri yüklendi.',
    toastSessionCleared: 'Kayıtlı oturum temizlendi.',
    encHeading: 'Gerçek PDF Şifreleme (128-bit)',
    encDesc: 'Belgenizi açılış parolası ve yazdırma/kopyalama izinleriyle gerçekten kilitleyerek indirin.',
    encUserPwd: 'Açılış Parolası',
    encUserPwdPh: 'En az 3 karakter',
    encOwnerPwd: 'Yönetici Parolası (opsiyonel)',
    encOwnerPwdPh: 'İzin değişiklikleri için',
    encAllowPrint: 'Yazdırmaya izin ver',
    encAllowCopy: 'Metin kopyalamaya izin ver',
    encBtnDownload: 'Şifreli PDF İndir',
    encBtnApply: 'Oturuma Uygula ve İndir',
    encBusy: 'Şifreleniyor...',
    encDoneDownload: 'Şifreli PDF indirildi.',
    encErrShort: 'Lütfen en az 3 karakterli bir parola girin.',
    encOptionalPwd: 'Parola ile Koru (Opsiyonel)',
    encOptionalHint: 'Doldurursanız indirilen PDF gerçekten şifrelenir.',
    ocrHeading: 'Gerçek Metin Tanıma (OCR)',
    ocrDesc: 'Taranmış veya görsel tabanlı sayfalardaki yazıları cihazınızda okuyarak aranabilir metne dönüştürür.',
    ocrLangLabel: 'OCR Dili',
    ocrRunBtn: 'Sayfaları Tara (OCR)',
    ocrBusy: 'Taranıyor...',
    ocrProgress: 'Sayfa {page}/{total} · %{pct}',
    ocrDone: 'OCR tamamlandı: {chars} karakter tanındı.',
    ocrErr: 'OCR işlemi başarısız oldu.',
    ocrSearchablePdfBtn: 'Metin Katmanlı PDF İndir',
    allToolsTitle: 'Tüm PDF Araçları',
    allToolsSubtitle: '{count} profesyonel araç — düzenleme, imzalama, form, sansürleme, dönüştürme ve baskı öncesi denetim.',
    allToolsSearchPh: 'Araçlarda ara (örn. filigran, OCR)...',
    allToolsAll: 'Tümü',
    allToolsEmpty: '“{query}” ile eşleşen araç bulunamadı.',
    catEdit: 'Düzenle',
    catPages: 'Sayfalar',
    catSignForms: 'İmzala ve Formlar',
    catComment: 'Yorum ve İncele',
    catProtect: 'Koru ve Sansürle',
    catCombineCompare: 'Birleştir ve Karşılaştır',
    catExport: 'Dışa Aktar ve Dönüştür',
    catPrintAuto: 'Baskı, Erişilebilirlik ve Otomasyon',
    catPrintAutoShort: 'Baskı ve Otomasyon',
    orgEmptyMsg: 'Sayfaları düzenlemek için önce bir PDF belgesi açın.',
    orgPageCount: '{count} sayfa',
    orgSelectedCount: '· {count} seçili',
    orgSelectAll: 'Tümünü Seç',
    orgDeselectAll: 'Seçimi Kaldır',
    orgRotate90: 'Döndür +90°',
    orgBlankPage: 'Boş Sayfa',
    orgInsertPdf: 'PDF Ekle',
    orgReverse: 'Ters Sırala',
    orgDeleteSelected: 'Seçilileri Sil',
    orgRangePh: 'Aralık: 1-2',
    orgExtract: 'Ayıkla',
    orgSplitEvery: '{n} sayfa',
    orgSplitBtn: 'Böl',
    orgPageLabel: 'Sayfa {n}',
    cmbTitle: 'Dosyaları Birleştir',
    cmbSubtitle: 'Birden fazla PDF veya görseli sıralayın, sayfa aralığı belirleyin ve tek PDF olarak oluşturun.',
    cmbClear: 'Listeyi Temizle',
    cmbAddFile: 'Dosya Ekle',
    cmbDropHint: 'PDF, PNG veya JPG dosyalarını buraya sürükleyip bırakabilirsiniz.',
    cmbRangePh: 'Tümü (örn. 1-2)',
    cmbOutName: 'Çıktı adı:',
    cmbDownload: 'Doğrudan İndir',
    cmbMergeOpen: 'Birleştir ve Aç',
    cmbMerging: 'Birleştiriliyor...',
    cmbErrMin: 'Birleştirmek için en az bir dosya ekleyin.',
    cmbErrRead: '{name} okunamadı (parolalı veya bozuk PDF olabilir).',
    cmbImageLabel: 'Görsel',
    cmpTitle: 'Dosyaları Karşılaştır',
    cmpSubtitle: 'İki PDF sürümünü seçerek sayfa sayısı ve metin bazındaki ekleme/çıkarma farklarını inceleyin.',
    cmpSwap: 'Sürümleri Değiştir',
    cmpLeftHeading: 'Eski Sürüm (Referans)',
    cmpRightHeading: 'Yeni Sürüm (Karşılaştırılan)',
    cmpNoDoc: 'Belge seçilmedi.',
    cmpPickPdf: 'PDF Seç',
    cmpReportTitle: 'Karşılaştırma Raporu',
    cmpAdded: '+{n} eklenen',
    cmpRemoved: '−{n} çıkarılan',
    cmpSame: '{n} aynı',
    cmpNoText: 'Karşılaştırılacak metin bulunamadı.',
    cmpPickBoth: 'Fark raporunu görmek için hem eski hem yeni sürüm PDF dosyasını seçin.',
    expTitle: 'Dışa Aktar ve Kaydet',
    expMeta: '{name} · {pages} sayfa · {annots} açıklama · {fields} form alanı',
    expScale: 'Çözünürlük Ölçeği',
    expScale1: '1× (Standart ekran)',
    expScale2: '2× (Retina / Yüksek)',
    expScale3: '3× (Baskı kalitesi)',
    expBtnDownload: 'İndir',
    expBtnBusy: 'Hazırlanıyor...',
    expPdfTitle: 'Düzenlenebilir PDF (Önerilen)',
    expPdfDesc: 'Tüm metin, imza, filigran, Bates ve AcroForm alanlarını gömer.',
    expFlatTitle: 'Düzleştirilmiş PDF (Arşiv / Baskı)',
    expFlatDesc: 'Tüm katmanları ve sansürleri kalıcı görüntü katmanına işler.',
    expGrayTitle: 'Gri Tonlama PDF (Baskı)',
    expGrayDesc: 'Siyah-beyaz baskı için optimize edilmiş PDF çıktısı.',
    expPngTitle: 'PNG Görseller',
    expPngDesc: 'Her sayfayı kayıpsız yüksek çözünürlüklü PNG olarak indirir.',
    expJpgTitle: 'JPG Görseller',
    expJpgDesc: 'Her sayfayı kompakt JPG görseli olarak indirir.',
    expTxtTitle: 'Düz Metin (.txt)',
    expTxtDesc: 'PDF içindeki tüm aranabilir metni ayıklar.',
    expMdTitle: 'Markdown (.md)',
    expMdDesc: 'Başlık ve sayfa ayrımlarıyla Markdown belgesi.',
    expHtmlTitle: 'Web Sayfası (.html)',
    expHtmlDesc: 'Tarayıcıda okunabilir biçimlendirilmiş HTML.',
    expJsonTitle: 'Veri ve Formlar (.json)',
    expJsonDesc: 'Üstveri, açıklamalar, form verisi ve sayfa metinleri.',
    cmdSearchPh: 'Bir araç arayın (örn. Filigran, Sansür, Bates, OCR)...',
    cmdNoMatch: 'Eşleşen araç bulunamadı.',
    scTitle: 'Klavye Kısayolları',
    scCmd: 'Hızlı araç arama (Komut Paleti)',
    scOpen: 'Bilgisayardan PDF aç',
    scSave: 'PDF kaydet / dışa aktar',
    scFind: 'Belge içinde metin ara',
    scPrint: 'Yazdır',
    scUndo: 'Geri al',
    scRedo: 'İleri al',
    scZoom: 'Yakınlaştır / uzaklaştır / %100',
    scSelect: 'Seçim aracı',
    scHand: 'El (kaydırma) aracı',
    scText: 'Metin kutusu ekle',
    scHighlight: 'Vurgula',
    scNote: 'Yapışkan not',
    scDraw: 'Serbest çizim',
    scRedact: 'Sansür işareti',
    scArrows: 'Önceki / sonraki sayfa',
    sigTitle: 'Dijital İmza Oluştur',
    sigDraw: 'Çiz',
    sigType: 'Yaz',
    sigUpload: 'Görsel Yükle',
    sigLabel: 'İmza Adı',
    sigInk: 'Mürekkep',
    sigClear: 'Temizle',
    sigNamePh: 'Adınız Soyadınız',
    sigPreview: 'İmza Önizleme',
    sigUploadHint: 'Şeffaf PNG veya JPG imza görseli seçin',
    sigSaveUse: 'İmzayı Kaydet ve Kullan',
    pwdTitle: 'Belge Kilitli',
    pwdPrompt: '{name} dosyasını açmak için parolayı girin.',
    pwdPh: 'Belge parolası',
    pwdUnlock: 'Kilidi Aç',
    pwdWrong: 'Parola hatalı, tekrar deneyin.',
    sbPanelTitle: 'Belge Paneli',
    sbAddBm: '{n}. sayfaya yer imi ekle',
    sbBmPh: 'Bölüm başlığı...',
    sbBmEmpty: 'Henüz yer imi yok. Önemli bölümlere hızlıca dönmek için yukarıdan ekleyin.',
    sbAll: 'Tümü',
    sbNote: 'Not',
    sbHighlight: 'Vurgu',
    sbRedact: 'Sansür',
    sbCommentsEmpty: 'Bu görünümde henüz açıklama veya yorum yok.',
    sbAddAttachment: 'Dosya Eki Ekle',
    sbAttachmentsEmpty: 'Belgeye eklenmiş dosya yok. Sözleşme eki, fatura veya kaynak dosyalarını ekleyebilirsiniz.',
    sbUserFallback: 'Kullanıcı',
    rpSecProps: 'Araç Özellikleri',
    rpSecWm: 'Filigran',
    rpSecHf: 'Üstbilgi ve Altbilgi',
    rpSecBates: 'Bates Numaralandırma',
    rpSecCrop: 'Sayfa Kırpma',
    rpSecBg: 'Arka Plan Rengi',
    rpSecMeta: 'Belge Özellikleri',
    rpSecFillSign: 'Doldur ve İmzala',
    rpSecForms: 'Form Hazırla',
    rpSecRedact: 'Sansürle (Redaksiyon)',
    rpSecProtect: 'Koruma ve Şifreleme',
    rpSecOptimize: 'Optimize Et ve Küçült',
    rpSecPreflight: 'Baskı ve Preflight',
    rpSecScan: 'Tara ve Metin Tanı (OCR)',
    rpSecAccess: 'Erişilebilirlik Denetimi',
    rpSecReadAloud: 'Sesli Oku',
    rpSecActions: 'Eylem Sihirbazı',
    rpGrpEdit: 'Düzenleme ve Biçim',
    rpGrpSign: 'İmza ve Form',
    rpGrpSec: 'Güvenlik',
    rpGrpTools: 'Optimizasyon, Baskı ve Araçlar',
    rpColor: 'Renk',
    rpStrokeWidth: 'Çizgi Kalınlığı',
    rpFontSize: 'Yazı Boyutu',
    rpStampTemplates: 'Damga Şablonları',
    rpCustomStampPh: 'Özel damga metni...',
    rpSelect: 'Seç',
    rpMeasureUnit: 'Ölçüm Birimi',
    rpSelectedItem: 'Seçili Öğe',
    rpDelete: 'Sil',
    rpWidth: 'Genişlik',
    rpEnableWm: 'Filigranı etkinleştir',
    rpWmText: 'Metin',
    rpWmPos: 'Yerleşim',
    rpPosCenter: 'Ortala',
    rpPosTop: 'Üst Bölüm',
    rpPosBottom: 'Alt Bölüm',
    rpPosTile: 'Döşe (Tekrarlı)',
    rpOpacity: 'Opaklık',
    rpAngle: 'Açı',
    rpPageRangeAll: 'Sayfa Aralığı (boş = tümü)',
    rpEnableHf: 'Üstbilgi ve altbilgiyi etkinleştir',
    rpEnableBates: 'Bates numaralandırmayı göster',
    rpBatesPreview: 'Önizleme',
    rpBatesPrefix: 'Önek (Prefix)',
    rpBatesStart: 'Başlangıç',
    rpBatesDigits: 'Hane Sayısı',
    rpPosition: 'Konum',
    rpCropHint: 'Kırmızı kesikli çerçeve canlı önizlemedir; PDF Kaydet sırasında CropBox olarak uygulanır.',
    rpResetCrop: 'Kırpmayı Sıfırla',
    rpEnableBg: 'Arka plan tonunu etkinleştir',
    rpIntensity: 'Yoğunluk',
    rpMetaTitle: 'Başlık',
    rpMetaAuthor: 'Yazar',
    rpMetaSubject: 'Konu',
    rpMetaKeywords: 'Anahtar Kelimeler (virgülle)',
    rpMetaLang: 'Dil Kodu',
    rpMetaCreator: 'Oluşturan',
    rpFillTools: 'Hızlı Doldurma Araçları',
    rpSavedSigs: 'Kayıtlı İmzalarım',
    rpNewSig: 'Yeni İmza',
    rpCreateFirstSig: 'İlk İmzanızı Oluşturun',
    rpSigHint: 'İmzanızı seçtikten sonra sayfada istediğiniz yere tıklayarak yerleştirin.',
    rpFormDesign: 'Tasarım Modu',
    rpFormFill: 'Doldurma Modu',
    rpAddFormField: 'Sayfaya AcroForm Alanı Ekle',
    rpExportFormJson: 'Form Verisini JSON İndir',
    rpImportFormJson: 'JSON Verisi İçe Aktar',
    rpRedactDesc: 'Hassas alanların üzerini çizerek sansür işaretleri oluşturun. Uygulandığında içerik kalıcı olarak siyah katmana gömülür.',
    rpSelectRedactTool: 'Sansür Kutu Aracını Seç',
    rpPendingRedacts: 'Bekleyen işaret',
    rpApplyRedacts: 'Sansürleri Kalıcı Uygula',
    rpApplying: 'Uygulanıyor...',
    rpSanitizeTitle: 'Belgeyi Temizle (Sanitize)',
    rpSanitizeDesc: 'Yazar, başlık, anahtar kelime ve oluşturucu üstverilerini tek tıkla sıfırlar.',
    rpSanitizeBtn: 'Gizli Üstverileri Temizle',
    rpCurrentSize: 'Mevcut boyut',
    rpPresetPrint: 'Baskı',
    rpPresetBalanced: 'Dengeli',
    rpPresetWeb: 'Web',
    rpImageQuality: 'Görsel Kalitesi',
    rpGrayscaleSave: 'Gri tonlamaya çevir (ek tasarruf)',
    rpOptimizeBtn: 'Optimize Et ve İndir',
    rpOptimizing: 'Optimize ediliyor...',
    rpFlattenBtn: 'Tüm Katmanları Düzleştir',
    rpGrayscalePrintBtn: 'Gri Tonlama Baskı PDF İndir',
    rpScanDesc: 'Taranmış sayfaların eğriliğini düzeltin, kontrastı artırın veya OCR ile metin çıkarın.',
    rpGrayscale: 'Gri tonlama',
    rpHighContrast: 'Belge netleştirme (yüksek kontrast)',
    rpDeskew: 'Eğrilik Düzeltme',
    rpBrightness: 'Parlaklık',
    rpThreshold: 'Siyah-Beyaz Eşiği',
    rpOff: 'Kapalı',
    rpDownloadEnhanced: 'İyileştirilmiş PDF İndir',
    rpDownloadTxt: 'Çıkarılan Metni TXT İndir',
    rpResetFilters: 'Filtreleri Sıfırla',
    rpTtsDesc: 'Belgeden çıkarılan metni sisteminizin ses sentezleyicisi ile sesli dinleyin.',
    rpVoice: 'Ses',
    rpDefaultVoice: 'Varsayılan sistem sesi',
    rpRate: 'Hız',
    rpRead: 'Oku',
    rpReRead: 'Yeniden Oku',
    rpStop: 'Durdur',
    rpActionsDesc: 'Tekrarlayan belge işlemlerini tek tıkla aktif belgeye uygulayın.',
    rpRunFlow: 'Akışı Çalıştır',
    rpFixGo: 'Düzeltmeye Git',
    vpSearchPh: 'Belgede ara...',
    vpPrevMatch: 'Önceki eşleşme',
    vpNextMatch: 'Sonraki eşleşme',
    vpPrevPage: 'Önceki sayfa',
    vpNextPage: 'Sonraki sayfa',
    vpFitWidth: 'Genişliğe sığdır',
    vpZoomIn: 'Yakınlaştır',
    vpZoomOut: 'Uzaklaştır',
    vpCont: 'Sürekli görünüm',
    vpSingle: 'Tek sayfa',
    vpTwo: 'Çift sayfa',
    vpDragTabHint: 'Sıralamak için sürükleyin',
  },
  en: {
    quickBlankBtn: 'Plain Blank PDF',
    quickBlankHint: 'Open a clean 1-page A4 PDF in one click',
    quickBlankFileName: 'Blank_Document.pdf',
    settingsSessionTitle: 'Auto-Save Open Documents',
    settingsSessionDesc: 'Automatically restores open tabs and edits when you reload the app.',
    clearSessionBtn: 'Clear Session',
    toastSessionRestored: 'Restored {count} document(s) from your previous session.',
    toastSessionCleared: 'Saved session cleared.',
    encHeading: 'Real PDF Encryption (128-bit)',
    encDesc: 'Lock and download your PDF with a real open password and print/copy permissions.',
    encUserPwd: 'Open Password',
    encUserPwdPh: 'At least 3 characters',
    encOwnerPwd: 'Owner Password (optional)',
    encOwnerPwdPh: 'For permission changes',
    encAllowPrint: 'Allow printing',
    encAllowCopy: 'Allow copying text',
    encBtnDownload: 'Download Encrypted PDF',
    encBtnApply: 'Encrypt & Download',
    encBusy: 'Encrypting...',
    encDoneDownload: 'Encrypted PDF downloaded.',
    encErrShort: 'Enter a password of at least 3 characters.',
    encOptionalPwd: 'Password Protect (Optional)',
    encOptionalHint: 'When filled, the exported PDF is truly encrypted.',
    ocrHeading: 'Real Text Recognition (OCR)',
    ocrDesc: 'Reads text from scanned or image-based pages locally in your browser so it becomes searchable.',
    ocrLangLabel: 'OCR Language',
    ocrRunBtn: 'Run OCR on Pages',
    ocrBusy: 'Scanning...',
    ocrProgress: 'Page {page}/{total} · {pct}%',
    ocrDone: 'OCR complete: {chars} characters recognized.',
    ocrErr: 'OCR failed.',
    ocrSearchablePdfBtn: 'Download Searchable PDF',
    allToolsTitle: 'All PDF Tools',
    allToolsSubtitle: '{count} pro tools — editing, signing, forms, redaction, conversion, and preflight checks.',
    allToolsSearchPh: 'Search tools (e.g. watermark, OCR)...',
    allToolsAll: 'All',
    allToolsEmpty: 'No tools matched “{query}”.',
    catEdit: 'Edit',
    catPages: 'Pages',
    catSignForms: 'Sign & Forms',
    catComment: 'Comment & Review',
    catProtect: 'Protect & Redact',
    catCombineCompare: 'Combine & Compare',
    catExport: 'Export & Convert',
    catPrintAuto: 'Print, Accessibility & Automation',
    catPrintAutoShort: 'Print & Automation',
    orgEmptyMsg: 'Open a PDF document first to organize its pages.',
    orgPageCount: '{count} pages',
    orgSelectedCount: '· {count} selected',
    orgSelectAll: 'Select All',
    orgDeselectAll: 'Clear Selection',
    orgRotate90: 'Rotate +90°',
    orgBlankPage: 'Blank Page',
    orgInsertPdf: 'Insert PDF',
    orgReverse: 'Reverse',
    orgDeleteSelected: 'Delete Selected',
    orgRangePh: 'Range: 1-2',
    orgExtract: 'Extract',
    orgSplitEvery: '{n} page(s)',
    orgSplitBtn: 'Split',
    orgPageLabel: 'Page {n}',
    cmbTitle: 'Combine Files',
    cmbSubtitle: 'Reorder multiple PDFs or images, set page ranges, and merge into one PDF.',
    cmbClear: 'Clear List',
    cmbAddFile: 'Add Files',
    cmbDropHint: 'Drag and drop PDF, PNG, or JPG files here.',
    cmbRangePh: 'All (e.g. 1-2)',
    cmbOutName: 'Output name:',
    cmbDownload: 'Download',
    cmbMergeOpen: 'Merge & Open',
    cmbMerging: 'Merging...',
    cmbErrMin: 'Add at least one file to combine.',
    cmbErrRead: 'Could not read {name} (encrypted or damaged PDF).',
    cmbImageLabel: 'Image',
    cmpTitle: 'Compare Files',
    cmpSubtitle: 'Select two PDF versions to review page counts and line-by-line text differences.',
    cmpSwap: 'Swap Versions',
    cmpLeftHeading: 'Older Version (Reference)',
    cmpRightHeading: 'Newer Version (Compared)',
    cmpNoDoc: 'No document selected.',
    cmpPickPdf: 'Choose PDF',
    cmpReportTitle: 'Comparison Report',
    cmpAdded: '+{n} added',
    cmpRemoved: '−{n} removed',
    cmpSame: '{n} unchanged',
    cmpNoText: 'No text found to compare.',
    cmpPickBoth: 'Choose both an older and newer PDF version to view differences.',
    expTitle: 'Export & Save',
    expMeta: '{name} · {pages} pages · {annots} annotations · {fields} form fields',
    expScale: 'Resolution Scale',
    expScale1: '1× (Standard screen)',
    expScale2: '2× (Retina / High)',
    expScale3: '3× (Print quality)',
    expBtnDownload: 'Download',
    expBtnBusy: 'Preparing...',
    expPdfTitle: 'Editable PDF (Recommended)',
    expPdfDesc: 'Embeds text, signatures, watermarks, Bates numbers, and AcroForm fields.',
    expFlatTitle: 'Flattened PDF (Archive / Print)',
    expFlatDesc: 'Bakes all layers and redactions permanently into page images.',
    expGrayTitle: 'Grayscale PDF (Print)',
    expGrayDesc: 'Optimized PDF output for black-and-white printing.',
    expPngTitle: 'PNG Images',
    expPngDesc: 'Downloads each page as a lossless high-resolution PNG.',
    expJpgTitle: 'JPG Images',
    expJpgDesc: 'Downloads each page as a compact JPG image.',
    expTxtTitle: 'Plain Text (.txt)',
    expTxtDesc: 'Extracts all searchable text inside the PDF.',
    expMdTitle: 'Markdown (.md)',
    expMdDesc: 'Markdown document with headings and page separators.',
    expHtmlTitle: 'Web Page (.html)',
    expHtmlDesc: 'Readable HTML page formatted for browsers.',
    expJsonTitle: 'Data & Forms (.json)',
    expJsonDesc: 'Metadata, annotations, form fields, and page text.',
    cmdSearchPh: 'Search tools (e.g. Watermark, Redact, Bates, OCR)...',
    cmdNoMatch: 'No matching tools found.',
    scTitle: 'Keyboard Shortcuts',
    scCmd: 'Quick tool search (Command Palette)',
    scOpen: 'Open PDF from computer',
    scSave: 'Save / export PDF',
    scFind: 'Find text in document',
    scPrint: 'Print',
    scUndo: 'Undo',
    scRedo: 'Redo',
    scZoom: 'Zoom in / out / 100%',
    scSelect: 'Select tool',
    scHand: 'Hand (pan) tool',
    scText: 'Add text box',
    scHighlight: 'Highlight',
    scNote: 'Sticky note',
    scDraw: 'Freehand draw',
    scRedact: 'Redaction mark',
    scArrows: 'Previous / next page',
    sigTitle: 'Create Signature',
    sigDraw: 'Draw',
    sigType: 'Type',
    sigUpload: 'Upload Image',
    sigLabel: 'Signature Name',
    sigInk: 'Ink',
    sigClear: 'Clear',
    sigNamePh: 'Your Full Name',
    sigPreview: 'Signature Preview',
    sigUploadHint: 'Choose a transparent PNG or JPG signature image',
    sigSaveUse: 'Save & Use Signature',
    pwdTitle: 'Document Locked',
    pwdPrompt: 'Enter the password to open {name}.',
    pwdPh: 'Document password',
    pwdUnlock: 'Unlock',
    pwdWrong: 'Incorrect password, please try again.',
    sbPanelTitle: 'Document Panel',
    sbAddBm: 'Add bookmark on page {n}',
    sbBmPh: 'Section title...',
    sbBmEmpty: 'No bookmarks yet. Add one above to jump quickly to key sections.',
    sbAll: 'All',
    sbNote: 'Note',
    sbHighlight: 'Highlight',
    sbRedact: 'Redact',
    sbCommentsEmpty: 'No annotations or comments in this view yet.',
    sbAddAttachment: 'Attach File',
    sbAttachmentsEmpty: 'No files attached yet. Attach supporting invoices, appendices, or source files.',
    sbUserFallback: 'User',
    rpSecProps: 'Tool Properties',
    rpSecWm: 'Watermark',
    rpSecHf: 'Header & Footer',
    rpSecBates: 'Bates Numbering',
    rpSecCrop: 'Crop Page',
    rpSecBg: 'Background Color',
    rpSecMeta: 'Document Properties',
    rpSecFillSign: 'Fill & Sign',
    rpSecForms: 'Prepare Form',
    rpSecRedact: 'Redact',
    rpSecProtect: 'Protect & Encrypt',
    rpSecOptimize: 'Optimize & Compress',
    rpSecPreflight: 'Print & Preflight',
    rpSecScan: 'Scan & OCR',
    rpSecAccess: 'Accessibility Check',
    rpSecReadAloud: 'Read Aloud',
    rpSecActions: 'Action Wizard',
    rpGrpEdit: 'Edit & Format',
    rpGrpSign: 'Sign & Forms',
    rpGrpSec: 'Security',
    rpGrpTools: 'Optimize, Print & Tools',
    rpColor: 'Color',
    rpStrokeWidth: 'Stroke Width',
    rpFontSize: 'Font Size',
    rpStampTemplates: 'Stamp Presets',
    rpCustomStampPh: 'Custom stamp text...',
    rpSelect: 'Apply',
    rpMeasureUnit: 'Measurement Unit',
    rpSelectedItem: 'Selected Item',
    rpDelete: 'Delete',
    rpWidth: 'Width',
    rpEnableWm: 'Enable watermark',
    rpWmText: 'Text',
    rpWmPos: 'Position',
    rpPosCenter: 'Center',
    rpPosTop: 'Top',
    rpPosBottom: 'Bottom',
    rpPosTile: 'Tile (Repeat)',
    rpOpacity: 'Opacity',
    rpAngle: 'Angle',
    rpPageRangeAll: 'Page Range (blank = all)',
    rpEnableHf: 'Enable header & footer',
    rpEnableBates: 'Show Bates numbering',
    rpBatesPreview: 'Preview',
    rpBatesPrefix: 'Prefix',
    rpBatesStart: 'Start',
    rpBatesDigits: 'Digits',
    rpPosition: 'Position',
    rpCropHint: 'Dashed red frame previews the crop; applied as PDF CropBox when saving.',
    rpResetCrop: 'Reset Crop',
    rpEnableBg: 'Enable background tint',
    rpIntensity: 'Intensity',
    rpMetaTitle: 'Title',
    rpMetaAuthor: 'Author',
    rpMetaSubject: 'Subject',
    rpMetaKeywords: 'Keywords (comma-separated)',
    rpMetaLang: 'Language Code',
    rpMetaCreator: 'Creator',
    rpFillTools: 'Quick Fill Tools',
    rpSavedSigs: 'Saved Signatures',
    rpNewSig: 'New Signature',
    rpCreateFirstSig: 'Create Your First Signature',
    rpSigHint: 'Select a signature, then click anywhere on the page to place it.',
    rpFormDesign: 'Design Mode',
    rpFormFill: 'Fill Mode',
    rpAddFormField: 'Add AcroForm Field',
    rpExportFormJson: 'Export Form Data (JSON)',
    rpImportFormJson: 'Import Form JSON',
    rpRedactDesc: 'Draw over sensitive areas to mark redactions. Once applied, underlying content is permanently removed.',
    rpSelectRedactTool: 'Select Redact Box Tool',
    rpPendingRedacts: 'Pending marks',
    rpApplyRedacts: 'Apply Redactions Permanently',
    rpApplying: 'Applying...',
    rpSanitizeTitle: 'Sanitize Document',
    rpSanitizeDesc: 'Clears author, title, keywords, and creator metadata in one click.',
    rpSanitizeBtn: 'Remove Hidden Metadata',
    rpCurrentSize: 'Current size',
    rpPresetPrint: 'Print',
    rpPresetBalanced: 'Balanced',
    rpPresetWeb: 'Web',
    rpImageQuality: 'Image Quality',
    rpGrayscaleSave: 'Convert to grayscale (smaller)',
    rpOptimizeBtn: 'Optimize & Download',
    rpOptimizing: 'Optimizing...',
    rpFlattenBtn: 'Flatten All Layers',
    rpGrayscalePrintBtn: 'Download Grayscale PDF',
    rpScanDesc: 'Fix skew, boost contrast, or run real OCR on scanned pages.',
    rpGrayscale: 'Grayscale',
    rpHighContrast: 'Enhance contrast',
    rpDeskew: 'Deskew',
    rpBrightness: 'Brightness',
    rpThreshold: 'B&W Threshold',
    rpOff: 'Off',
    rpDownloadEnhanced: 'Download Enhanced PDF',
    rpDownloadTxt: 'Download Text (.txt)',
    rpResetFilters: 'Reset Filters',
    rpTtsDesc: 'Listen to extracted document text using your system speech synthesizer.',
    rpVoice: 'Voice',
    rpDefaultVoice: 'Default system voice',
    rpRate: 'Speed',
    rpRead: 'Read',
    rpReRead: 'Restart',
    rpStop: 'Stop',
    rpActionsDesc: 'Run recurring multi-step workflows on the active PDF in one click.',
    rpRunFlow: 'Run Workflow',
    rpFixGo: 'Go to Fix',
    vpSearchPh: 'Search document...',
    vpPrevMatch: 'Previous match',
    vpNextMatch: 'Next match',
    vpPrevPage: 'Previous page',
    vpNextPage: 'Next page',
    vpFitWidth: 'Fit width',
    vpZoomIn: 'Zoom in',
    vpZoomOut: 'Zoom out',
    vpCont: 'Continuous',
    vpSingle: 'Single page',
    vpTwo: 'Two-page',
    vpDragTabHint: 'Drag to reorder tab',
  },
  es: {
    quickBlankBtn: 'PDF en blanco',
    quickBlankHint: 'Abre un PDF A4 limpio de 1 página en un clic',
    quickBlankFileName: 'Documento_Blanco.pdf',
    settingsSessionTitle: 'Guardado automático de pestañas',
    settingsSessionDesc: 'Restaura tus pestañas abiertas y cambios al recargar.',
    clearSessionBtn: 'Limpiar sesión',
    toastSessionRestored: 'Se restauraron {count} documento(s) de la sesión anterior.',
    toastSessionCleared: 'Sesión guardada eliminada.',
    encHeading: 'Cifrado real de PDF (128 bits)',
    encDesc: 'Protege y descarga tu PDF con contraseña real y permisos de impresión/copia.',
    encUserPwd: 'Contraseña de apertura',
    encUserPwdPh: 'Mínimo 3 caracteres',
    encOwnerPwd: 'Contraseña de propietario (opcional)',
    encOwnerPwdPh: 'Para cambiar permisos',
    encAllowPrint: 'Permitir impresión',
    encAllowCopy: 'Permitir copiar texto',
    encBtnDownload: 'Descargar PDF cifrado',
    encBtnApply: 'Cifrar y descargar',
    encBusy: 'Cifrando...',
    encDoneDownload: 'PDF cifrado descargado.',
    encErrShort: 'Introduce al menos 3 caracteres.',
    encOptionalPwd: 'Proteger con contraseña (opcional)',
    encOptionalHint: 'Si la completas, el PDF exportado quedará cifrado.',
    ocrHeading: 'Reconocimiento de texto real (OCR)',
    ocrDesc: 'Lee el texto de páginas escaneadas localmente para hacerlo buscable.',
    ocrLangLabel: 'Idioma OCR',
    ocrRunBtn: 'Ejecutar OCR',
    ocrBusy: 'Escaneando...',
    ocrProgress: 'Página {page}/{total} · {pct}%',
    ocrDone: 'OCR completado: {chars} caracteres reconocidos.',
    ocrErr: 'Error en OCR.',
    ocrSearchablePdfBtn: 'Descargar PDF buscable',
    allToolsTitle: 'Todas las herramientas PDF',
    allToolsSubtitle: '{count} herramientas — edición, firmas, formularios, censura, conversión y preimpresión.',
    allToolsSearchPh: 'Buscar herramientas (ej. marca de agua, OCR)...',
    allToolsAll: 'Todas',
    allToolsEmpty: 'No se encontraron herramientas para “{query}”.',
    catEdit: 'Editar',
    catPages: 'Páginas',
    catSignForms: 'Firmar y formularios',
    catComment: 'Comentar y revisar',
    catProtect: 'Proteger y censurar',
    catCombineCompare: 'Combinar y comparar',
    catExport: 'Exportar y convertir',
    catPrintAuto: 'Impresión, accesibilidad y automatización',
    catPrintAutoShort: 'Impresión y auto',
    orgEmptyMsg: 'Abre primero un PDF para organizar sus páginas.',
    orgPageCount: '{count} páginas',
    orgSelectedCount: '· {count} selec.',
    orgSelectAll: 'Seleccionar todo',
    orgDeselectAll: 'Quitar selección',
    orgRotate90: 'Rotar +90°',
    orgBlankPage: 'Página en blanco',
    orgInsertPdf: 'Insertar PDF',
    orgReverse: 'Invertir orden',
    orgDeleteSelected: 'Eliminar selec.',
    orgRangePh: 'Rango: 1-2',
    orgExtract: 'Extraer',
    orgSplitEvery: '{n} pág.',
    orgSplitBtn: 'Dividir',
    orgPageLabel: 'Página {n}',
    cmbTitle: 'Combinar archivos',
    cmbSubtitle: 'Ordena varios PDF o imágenes y únelos en un solo documento.',
    cmbClear: 'Limpiar lista',
    cmbAddFile: 'Agregar archivos',
    cmbDropHint: 'Arrastra y suelta archivos PDF, PNG o JPG aquí.',
    cmbRangePh: 'Todas (ej. 1-2)',
    cmbOutName: 'Nombre salida:',
    cmbDownload: 'Descargar',
    cmbMergeOpen: 'Combinar y abrir',
    cmbMerging: 'Combinando...',
    cmbErrMin: 'Agrega al menos un archivo para combinar.',
    cmbErrRead: 'No se pudo leer {name}.',
    cmbImageLabel: 'Imagen',
    cmpTitle: 'Comparar archivos',
    cmpSubtitle: 'Compara dos versiones de un PDF línea por línea.',
    cmpSwap: 'Intercambiar',
    cmpLeftHeading: 'Versión anterior (Referencia)',
    cmpRightHeading: 'Versión nueva (Comparada)',
    cmpNoDoc: 'Ningún documento seleccionado.',
    cmpPickPdf: 'Elegir PDF',
    cmpReportTitle: 'Informe de comparación',
    cmpAdded: '+{n} añad.',
    cmpRemoved: '−{n} elim.',
    cmpSame: '{n} iguales',
    cmpNoText: 'No hay texto para comparar.',
    cmpPickBoth: 'Elige ambas versiones para ver las diferencias.',
    expTitle: 'Exportar y guardar',
    expMeta: '{name} · {pages} pág. · {annots} anot. · {fields} campos',
    expScale: 'Escala de resolución',
    expScale1: '1× (Pantalla estándar)',
    expScale2: '2× (Retina / Alta)',
    expScale3: '3× (Calidad impresión)',
    expBtnDownload: 'Descargar',
    expBtnBusy: 'Preparando...',
    expPdfTitle: 'PDF editable (Recomendado)',
    expPdfDesc: 'Incrusta texto, firmas, marcas de agua, Bates y campos AcroForm.',
    expFlatTitle: 'PDF aplanado (Archivo / Impresión)',
    expFlatDesc: 'Funde capas y censuras permanentemente en las páginas.',
    expGrayTitle: 'PDF en escala de grises',
    expGrayDesc: 'Optimizado para impresión en blanco y negro.',
    expPngTitle: 'Imágenes PNG',
    expPngDesc: 'Descarga cada página como PNG de alta resolución.',
    expJpgTitle: 'Imágenes JPG',
    expJpgDesc: 'Descarga cada página como JPG compacto.',
    expTxtTitle: 'Texto plano (.txt)',
    expTxtDesc: 'Extrae todo el texto del PDF.',
    expMdTitle: 'Markdown (.md)',
    expMdDesc: 'Documento Markdown con títulos por página.',
    expHtmlTitle: 'Página web (.html)',
    expHtmlDesc: 'HTML legible en navegador.',
    expJsonTitle: 'Datos y formularios (.json)',
    expJsonDesc: 'Metadatos, anotaciones, formularios y texto.',
    cmdSearchPh: 'Buscar herramienta (ej. Marca de agua, OCR)...',
    cmdNoMatch: 'No se encontraron herramientas.',
    scTitle: 'Atajos de teclado',
    scCmd: 'Búsqueda rápida (Paleta)',
    scOpen: 'Abrir PDF',
    scSave: 'Guardar / exportar PDF',
    scFind: 'Buscar en el documento',
    scPrint: 'Imprimir',
    scUndo: 'Deshacer',
    scRedo: 'Rehacer',
    scZoom: 'Zoom / 100%',
    scSelect: 'Herramienta selección',
    scHand: 'Herramienta mano',
    scText: 'Añadir texto',
    scHighlight: 'Resaltar',
    scNote: 'Nota adhesiva',
    scDraw: 'Dibujo libre',
    scRedact: 'Censurar',
    scArrows: 'Página anterior / siguiente',
    sigTitle: 'Crear firma',
    sigDraw: 'Dibujar',
    sigType: 'Escribir',
    sigUpload: 'Subir imagen',
    sigLabel: 'Nombre de la firma',
    sigInk: 'Tinta',
    sigClear: 'Limpiar',
    sigNamePh: 'Tu nombre completo',
    sigPreview: 'Vista previa',
    sigUploadHint: 'Elige una imagen PNG o JPG transparente',
    sigSaveUse: 'Guardar y usar',
    pwdTitle: 'Documento bloqueado',
    pwdPrompt: 'Introduce la contraseña para abrir {name}.',
    pwdPh: 'Contraseña',
    pwdUnlock: 'Desbloquear',
    pwdWrong: 'Contraseña incorrecta.',
    sbPanelTitle: 'Panel del documento',
    sbAddBm: 'Añadir marcador en pág. {n}',
    sbBmPh: 'Título de sección...',
    sbBmEmpty: 'Sin marcadores todavía.',
    sbAll: 'Todo',
    sbNote: 'Nota',
    sbHighlight: 'Resaltado',
    sbRedact: 'Censura',
    sbCommentsEmpty: 'No hay comentarios en esta vista.',
    sbAddAttachment: 'Adjuntar archivo',
    sbAttachmentsEmpty: 'No hay archivos adjuntos.',
    sbUserFallback: 'Usuario',
    rpSecProps: 'Propiedades',
    rpSecWm: 'Marca de agua',
    rpSecHf: 'Encabezado y pie',
    rpSecBates: 'Numeración Bates',
    rpSecCrop: 'Recortar página',
    rpSecBg: 'Color de fondo',
    rpSecMeta: 'Propiedades del documento',
    rpSecFillSign: 'Rellenar y firmar',
    rpSecForms: 'Preparar formulario',
    rpSecRedact: 'Censurar',
    rpSecProtect: 'Proteger y cifrar',
    rpSecOptimize: 'Optimizar y comprimir',
    rpSecPreflight: 'Impresión y preflight',
    rpSecScan: 'Escanear y OCR',
    rpSecAccess: 'Accesibilidad',
    rpSecReadAloud: 'Leer en voz alta',
    rpSecActions: 'Asistente de acciones',
    rpGrpEdit: 'Edición y formato',
    rpGrpSign: 'Firma y formularios',
    rpGrpSec: 'Seguridad',
    rpGrpTools: 'Optimización y herramientas',
    rpColor: 'Color',
    rpStrokeWidth: 'Grosor de línea',
    rpFontSize: 'Tamaño de fuente',
    rpStampTemplates: 'Sellos',
    rpCustomStampPh: 'Texto de sello...',
    rpSelect: 'Usar',
    rpMeasureUnit: 'Unidad de medida',
    rpSelectedItem: 'Elemento seleccionado',
    rpDelete: 'Eliminar',
    rpWidth: 'Ancho',
    rpEnableWm: 'Activar marca de agua',
    rpWmText: 'Texto',
    rpWmPos: 'Posición',
    rpPosCenter: 'Centro',
    rpPosTop: 'Arriba',
    rpPosBottom: 'Abajo',
    rpPosTile: 'Mosaico',
    rpOpacity: 'Opacidad',
    rpAngle: 'Ángulo',
    rpPageRangeAll: 'Rango de páginas (vacío = todas)',
    rpEnableHf: 'Activar encabezado y pie',
    rpEnableBates: 'Mostrar numeración Bates',
    rpBatesPreview: 'Vista previa',
    rpBatesPrefix: 'Prefijo',
    rpBatesStart: 'Inicio',
    rpBatesDigits: 'Dígitos',
    rpPosition: 'Posición',
    rpCropHint: 'El recuadro rojo es vista previa; se aplica al guardar.',
    rpResetCrop: 'Restablecer recorte',
    rpEnableBg: 'Activar color de fondo',
    rpIntensity: 'Intensidad',
    rpMetaTitle: 'Título',
    rpMetaAuthor: 'Autor',
    rpMetaSubject: 'Asunto',
    rpMetaKeywords: 'Palabras clave',
    rpMetaLang: 'Idioma',
    rpMetaCreator: 'Creador',
    rpFillTools: 'Herramientas rápidas',
    rpSavedSigs: 'Firmas guardadas',
    rpNewSig: 'Nueva firma',
    rpCreateFirstSig: 'Crear primera firma',
    rpSigHint: 'Elige una firma y haz clic en la página.',
    rpFormDesign: 'Diseño',
    rpFormFill: 'Rellenar',
    rpAddFormField: 'Añadir campo AcroForm',
    rpExportFormJson: 'Exportar JSON',
    rpImportFormJson: 'Importar JSON',
    rpRedactDesc: 'Marca áreas sensibles para eliminarlas permanentemente al aplicar.',
    rpSelectRedactTool: 'Elegir herramienta de censura',
    rpPendingRedacts: 'Marcas pendientes',
    rpApplyRedacts: 'Aplicar censuras',
    rpApplying: 'Aplicando...',
    rpSanitizeTitle: 'Limpiar metadatos',
    rpSanitizeDesc: 'Borra autor, título y datos ocultos en un clic.',
    rpSanitizeBtn: 'Eliminar metadatos ocultos',
    rpCurrentSize: 'Tamaño actual',
    rpPresetPrint: 'Impresión',
    rpPresetBalanced: 'Equilibrado',
    rpPresetWeb: 'Web',
    rpImageQuality: 'Calidad de imagen',
    rpGrayscaleSave: 'Escala de grises (más ligero)',
    rpOptimizeBtn: 'Optimizar y descargar',
    rpOptimizing: 'Optimizando...',
    rpFlattenBtn: 'Aplanar todas las capas',
    rpGrayscalePrintBtn: 'Descargar PDF en grises',
    rpScanDesc: 'Mejora páginas escaneadas o ejecuta OCR local.',
    rpGrayscale: 'Escala de grises',
    rpHighContrast: 'Alto contraste',
    rpDeskew: 'Enderezar',
    rpBrightness: 'Brillo',
    rpThreshold: 'Umbral B/N',
    rpOff: 'Desactivado',
    rpDownloadEnhanced: 'Descargar PDF mejorado',
    rpDownloadTxt: 'Descargar texto (.txt)',
    rpResetFilters: 'Restablecer filtros',
    rpTtsDesc: 'Escucha el texto del documento con la voz del sistema.',
    rpVoice: 'Voz',
    rpDefaultVoice: 'Voz predeterminada',
    rpRate: 'Velocidad',
    rpRead: 'Leer',
    rpReRead: 'Reiniciar',
    rpStop: 'Detener',
    rpActionsDesc: 'Ejecuta flujos automáticos en un clic.',
    rpRunFlow: 'Ejecutar flujo',
    rpFixGo: 'Ir a corregir',
    vpSearchPh: 'Buscar en documento...',
    vpPrevMatch: 'Coincidencia anterior',
    vpNextMatch: 'Siguiente coincidencia',
    vpPrevPage: 'Página anterior',
    vpNextPage: 'Página siguiente',
    vpFitWidth: 'Ajustar ancho',
    vpZoomIn: 'Acercar',
    vpZoomOut: 'Alejar',
    vpCont: 'Continuo',
    vpSingle: 'Una página',
    vpTwo: 'Dos páginas',
    vpDragTabHint: 'Arrastra para reordenar',
  },
  fr: {
    quickBlankBtn: 'PDF vierge',
    quickBlankHint: 'Ouvre un PDF A4 simple en un clic',
    quickBlankFileName: 'Document_Vierge.pdf',
    settingsSessionTitle: 'Sauvegarde auto des onglets',
    settingsSessionDesc: 'Restaure vos onglets ouverts et modifications au rechargement.',
    clearSessionBtn: 'Effacer session',
    toastSessionRestored: '{count} document(s) restauré(s).',
    toastSessionCleared: 'Session enregistrée effacée.',
    encHeading: 'Chiffrement PDF réel (128 bits)',
    encDesc: 'Protégez et téléchargez votre PDF avec un mot de passe réel.',
    encUserPwd: 'Mot de passe d’ouverture',
    encUserPwdPh: '3 caractères minimum',
    encOwnerPwd: 'Mot de passe propriétaire (optionnel)',
    encOwnerPwdPh: 'Pour les permissions',
    encAllowPrint: 'Autoriser l’impression',
    encAllowCopy: 'Autoriser la copie de texte',
    encBtnDownload: 'Télécharger PDF chiffré',
    encBtnApply: 'Chiffrer et télécharger',
    encBusy: 'Chiffrement...',
    encDoneDownload: 'PDF chiffré téléchargé.',
    encErrShort: 'Saisissez au moins 3 caractères.',
    encOptionalPwd: 'Protéger par mot de passe (optionnel)',
    encOptionalHint: 'Si renseigné, le PDF exporté sera chiffré.',
    ocrHeading: 'Reconnaissance de texte réelle (OCR)',
    ocrDesc: 'Extrait localement le texte des pages numérisées.',
    ocrLangLabel: 'Langue OCR',
    ocrRunBtn: 'Lancer l’OCR',
    ocrBusy: 'Analyse...',
    ocrProgress: 'Page {page}/{total} · {pct}%',
    ocrDone: 'OCR terminé : {chars} caractères reconnus.',
    ocrErr: 'Échec de l’OCR.',
    ocrSearchablePdfBtn: 'Télécharger PDF consultable',
    allToolsTitle: 'Tous les outils PDF',
    allToolsSubtitle: '{count} outils pros — édition, signature, formulaires, censure et conversion.',
    allToolsSearchPh: 'Rechercher un outil (filigrane, OCR)...',
    allToolsAll: 'Tous',
    allToolsEmpty: 'Aucun outil ne correspond à « {query} ».',
    catEdit: 'Modifier',
    catPages: 'Pages',
    catSignForms: 'Signer et formulaires',
    catComment: 'Commenter',
    catProtect: 'Protéger et censurer',
    catCombineCompare: 'Combiner et comparer',
    catExport: 'Exporter et convertir',
    catPrintAuto: 'Impression, accessibilité et automatisation',
    catPrintAutoShort: 'Impression et auto',
    orgEmptyMsg: 'Ouvrez d’abord un PDF pour organiser ses pages.',
    orgPageCount: '{count} pages',
    orgSelectedCount: '· {count} sél.',
    orgSelectAll: 'Tout sélectionner',
    orgDeselectAll: 'Tout désélectionner',
    orgRotate90: 'Pivoter +90°',
    orgBlankPage: 'Page vierge',
    orgInsertPdf: 'Insérer PDF',
    orgReverse: 'Inverser',
    orgDeleteSelected: 'Supprimer sél.',
    orgRangePh: 'Plage : 1-2',
    orgExtract: 'Extraire',
    orgSplitEvery: '{n} page(s)',
    orgSplitBtn: 'Diviser',
    orgPageLabel: 'Page {n}',
    cmbTitle: 'Combiner des fichiers',
    cmbSubtitle: 'Réordonnez plusieurs PDF ou images et fusionnez-les.',
    cmbClear: 'Vider',
    cmbAddFile: 'Ajouter fichiers',
    cmbDropHint: 'Glissez-déposez des fichiers PDF, PNG ou JPG ici.',
    cmbRangePh: 'Toutes (ex. 1-2)',
    cmbOutName: 'Nom du fichier :',
    cmbDownload: 'Télécharger',
    cmbMergeOpen: 'Fusionner et ouvrir',
    cmbMerging: 'Fusion...',
    cmbErrMin: 'Ajoutez au moins un fichier.',
    cmbErrRead: 'Impossible de lire {name}.',
    cmbImageLabel: 'Image',
    cmpTitle: 'Comparer des fichiers',
    cmpSubtitle: 'Comparez deux versions PDF ligne par ligne.',
    cmpSwap: 'Inverser',
    cmpLeftHeading: 'Ancienne version',
    cmpRightHeading: 'Nouvelle version',
    cmpNoDoc: 'Aucun document sélectionné.',
    cmpPickPdf: 'Choisir PDF',
    cmpReportTitle: 'Rapport de comparaison',
    cmpAdded: '+{n} ajout.',
    cmpRemoved: '−{n} suppr.',
    cmpSame: '{n} identiques',
    cmpNoText: 'Aucun texte à comparer.',
    cmpPickBoth: 'Sélectionnez les deux versions PDF.',
    expTitle: 'Exporter et enregistrer',
    expMeta: '{name} · {pages} pages · {annots} annot. · {fields} champs',
    expScale: 'Échelle',
    expScale1: '1× (Standard)',
    expScale2: '2× (Retina)',
    expScale3: '3× (Impression)',
    expBtnDownload: 'Télécharger',
    expBtnBusy: 'Préparation...',
    expPdfTitle: 'PDF modifiable (Recommandé)',
    expPdfDesc: 'Intègre texte, signatures, filigranes, Bates et champs.',
    expFlatTitle: 'PDF aplati (Archive)',
    expFlatDesc: 'Fige toutes les couches et censures.',
    expGrayTitle: 'PDF niveaux de gris',
    expGrayDesc: 'Optimisé pour impression noir et blanc.',
    expPngTitle: 'Images PNG',
    expPngDesc: 'Exporte chaque page en PNG haute définition.',
    expJpgTitle: 'Images JPG',
    expJpgDesc: 'Exporte chaque page en JPG compact.',
    expTxtTitle: 'Texte brut (.txt)',
    expTxtDesc: 'Extrait tout le texte du PDF.',
    expMdTitle: 'Markdown (.md)',
    expMdDesc: 'Document Markdown structuré.',
    expHtmlTitle: 'Page web (.html)',
    expHtmlDesc: 'HTML lisible dans le navigateur.',
    expJsonTitle: 'Données (.json)',
    expJsonDesc: 'Métadonnées, formulaires et texte.',
    cmdSearchPh: 'Rechercher un outil...',
    cmdNoMatch: 'Aucun outil trouvé.',
    scTitle: 'Raccourcis clavier',
    scCmd: 'Palette de commandes',
    scOpen: 'Ouvrir un PDF',
    scSave: 'Enregistrer / exporter',
    scFind: 'Rechercher',
    scPrint: 'Imprimer',
    scUndo: 'Annuler',
    scRedo: 'Rétablir',
    scZoom: 'Zoom / 100%',
    scSelect: 'Sélection',
    scHand: 'Main',
    scText: 'Texte',
    scHighlight: 'Surligner',
    scNote: 'Note',
    scDraw: 'Dessin libre',
    scRedact: 'Censure',
    scArrows: 'Page préc. / suiv.',
    sigTitle: 'Créer une signature',
    sigDraw: 'Dessiner',
    sigType: 'Saisir',
    sigUpload: 'Importer',
    sigLabel: 'Nom',
    sigInk: 'Encre',
    sigClear: 'Effacer',
    sigNamePh: 'Votre nom complet',
    sigPreview: 'Aperçu',
    sigUploadHint: 'Choisissez un PNG ou JPG transparent',
    sigSaveUse: 'Enregistrer et utiliser',
    pwdTitle: 'Document verrouillé',
    pwdPrompt: 'Entrez le mot de passe pour {name}.',
    pwdPh: 'Mot de passe',
    pwdUnlock: 'Déverrouiller',
    pwdWrong: 'Mot de passe incorrect.',
    sbPanelTitle: 'Panneau document',
    sbAddBm: 'Ajouter signet page {n}',
    sbBmPh: 'Titre...',
    sbBmEmpty: 'Aucun signet.',
    sbAll: 'Tout',
    sbNote: 'Note',
    sbHighlight: 'Surligné',
    sbRedact: 'Censure',
    sbCommentsEmpty: 'Aucune annotation.',
    sbAddAttachment: 'Joindre un fichier',
    sbAttachmentsEmpty: 'Aucune pièce jointe.',
    sbUserFallback: 'Utilisateur',
    rpSecProps: 'Propriétés',
    rpSecWm: 'Filigrane',
    rpSecHf: 'En-tête et pied',
    rpSecBates: 'Numérotation Bates',
    rpSecCrop: 'Rogner',
    rpSecBg: 'Arrière-plan',
    rpSecMeta: 'Métadonnées',
    rpSecFillSign: 'Remplir et signer',
    rpSecForms: 'Formulaires',
    rpSecRedact: 'Censurer',
    rpSecProtect: 'Protéger et chiffrer',
    rpSecOptimize: 'Optimiser',
    rpSecPreflight: 'Prépresse',
    rpSecScan: 'Scanner et OCR',
    rpSecAccess: 'Accessibilité',
    rpSecReadAloud: 'Lecture audio',
    rpSecActions: 'Automatisations',
    rpGrpEdit: 'Édition',
    rpGrpSign: 'Signature et formulaires',
    rpGrpSec: 'Sécurité',
    rpGrpTools: 'Outils',
    rpColor: 'Couleur',
    rpStrokeWidth: 'Épaisseur',
    rpFontSize: 'Taille',
    rpStampTemplates: 'Tampons',
    rpCustomStampPh: 'Tampon personnalisé...',
    rpSelect: 'OK',
    rpMeasureUnit: 'Unité',
    rpSelectedItem: 'Élément',
    rpDelete: 'Supprimer',
    rpWidth: 'Largeur',
    rpEnableWm: 'Activer le filigrane',
    rpWmText: 'Texte',
    rpWmPos: 'Position',
    rpPosCenter: 'Centre',
    rpPosTop: 'Haut',
    rpPosBottom: 'Bas',
    rpPosTile: 'Mosaïque',
    rpOpacity: 'Opacité',
    rpAngle: 'Angle',
    rpPageRangeAll: 'Plage (vide = toutes)',
    rpEnableHf: 'Activer en-tête et pied',
    rpEnableBates: 'Activer Bates',
    rpBatesPreview: 'Aperçu',
    rpBatesPrefix: 'Préfixe',
    rpBatesStart: 'Début',
    rpBatesDigits: 'Chiffres',
    rpPosition: 'Position',
    rpCropHint: 'Le cadre rouge prévisualise le rognage.',
    rpResetCrop: 'Réinitialiser',
    rpEnableBg: 'Activer la teinte',
    rpIntensity: 'Intensité',
    rpMetaTitle: 'Titre',
    rpMetaAuthor: 'Auteur',
    rpMetaSubject: 'Sujet',
    rpMetaKeywords: 'Mots-clés',
    rpMetaLang: 'Langue',
    rpMetaCreator: 'Créateur',
    rpFillTools: 'Outils rapides',
    rpSavedSigs: 'Signatures',
    rpNewSig: 'Nouvelle',
    rpCreateFirstSig: 'Créer une signature',
    rpSigHint: 'Sélectionnez puis cliquez sur la page.',
    rpFormDesign: 'Conception',
    rpFormFill: 'Remplir',
    rpAddFormField: 'Ajouter champ AcroForm',
    rpExportFormJson: 'Exporter JSON',
    rpImportFormJson: 'Importer JSON',
    rpRedactDesc: 'Les zones masquées sont supprimées définitivement.',
    rpSelectRedactTool: 'Outil de censure',
    rpPendingRedacts: 'En attente',
    rpApplyRedacts: 'Appliquer la censure',
    rpApplying: 'Application...',
    rpSanitizeTitle: 'Nettoyer métadonnées',
    rpSanitizeDesc: 'Efface auteur, titre et données cachées.',
    rpSanitizeBtn: 'Supprimer métadonnées',
    rpCurrentSize: 'Taille actuelle',
    rpPresetPrint: 'Impression',
    rpPresetBalanced: 'Équilibré',
    rpPresetWeb: 'Web',
    rpImageQuality: 'Qualité',
    rpGrayscaleSave: 'Niveaux de gris',
    rpOptimizeBtn: 'Optimiser et télécharger',
    rpOptimizing: 'Optimisation...',
    rpFlattenBtn: 'Aplatir les couches',
    rpGrayscalePrintBtn: 'PDF niveaux de gris',
    rpScanDesc: 'Améliorez les scans ou lancez l’OCR.',
    rpGrayscale: 'Niveaux de gris',
    rpHighContrast: 'Haut contraste',
    rpDeskew: 'Redresser',
    rpBrightness: 'Luminosité',
    rpThreshold: 'Seuil N/B',
    rpOff: 'Arrêt',
    rpDownloadEnhanced: 'Télécharger PDF amélioré',
    rpDownloadTxt: 'Télécharger texte',
    rpResetFilters: 'Réinitialiser',
    rpTtsDesc: 'Écoutez le texte avec la synthèse vocale.',
    rpVoice: 'Voix',
    rpDefaultVoice: 'Voix par défaut',
    rpRate: 'Vitesse',
    rpRead: 'Lire',
    rpReRead: 'Relire',
    rpStop: 'Arrêter',
    rpActionsDesc: 'Lancez des workflows en un clic.',
    rpRunFlow: 'Exécuter',
    rpFixGo: 'Corriger',
    vpSearchPh: 'Rechercher...',
    vpPrevMatch: 'Précédent',
    vpNextMatch: 'Suivant',
    vpPrevPage: 'Page précédente',
    vpNextPage: 'Page suivante',
    vpFitWidth: 'Ajuster largeur',
    vpZoomIn: 'Zoom +',
    vpZoomOut: 'Zoom -',
    vpCont: 'Continu',
    vpSingle: 'Simple',
    vpTwo: 'Double',
    vpDragTabHint: 'Glisser pour réordonner',
  },
};
